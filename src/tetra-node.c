/*
 * TETRA-NODE — Distributed Stateless UDP Node (COBS + K(p, 0x1D) + Holonomy)
 *
 * COMPILE:
 *   gcc -O2 -Wall -Wextra -o tetra-node src/tetra-node.c
 *
 * RUN:
 *   ./tetra-node [port]        # Live UDP daemon (default port 31415)
 *   ./tetra-node --self-test   # Loopback COBS packet roundtrip check & exit
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>
#include <netinet/in.h>

#ifndef PORT
#define PORT 31415
#endif

#define MAX_PACKET 1024
#define MAX_FRAME 256

typedef uint16_t Pair;

#define cons(a,d) ((((a) & 0xFF) << 8) | ((d) & 0xFF))
#define car(p)    (((p) >> 8) & 0xFF)
#define cdr(p)    ((p) & 0xFF)

#define CONSTITUTIONAL_C  0x1D
#define COBS_DELIMITER    0x00
#define COBS_STUFF        0x01

static Pair rotl(Pair x, int n) {
    n &= 15;
    return (Pair)((x << n) | (x >> (16 - n)));
}

static Pair rotr(Pair x, int n) {
    n &= 15;
    return (Pair)((x >> n) | (x << (16 - n)));
}

static Pair K(Pair p, Pair C) {
    return rotl(p, 1) ^ rotl(p, 3) ^ rotr(p, 2) ^ C;
}

static Pair compute_sid(Pair nf) {
    return K(nf, CONSTITUTIONAL_C);
}

static uint8_t hash8(Pair p) {
    uint8_t h = (uint8_t)(((p ^ (p >> 8) ^ (p >> 4)) * 17) & 0xFF);
    return (uint8_t)(h ^ (h >> 3) ^ 0x55);
}

static int holonomy_of(Pair p) {
    uint8_t h = hash8(p);
    if (h > 248) return 7;
    if (h > 240) return 1;
    if (h > 224) return 2;
    if (h > 192) return 3;
    if (h > 128) return 4;
    return 0;
}

static int is_context_invariant(Pair value) {
    Pair v0 = cons(car(value), cdr(value) | 0x80);
    Pair v1 = cons(car(value), cdr(value) & 0x7F);
    return compute_sid(v0) == compute_sid(v1);
}

static Pair cobs_decode(const uint8_t *data, ssize_t len, int *s_bit_out) {
    if (len < 3) return 0;
    if (data[0] != COBS_DELIMITER) return 0;
    if (data[len - 1] != COBS_DELIMITER) return 0;

    uint8_t decoded[MAX_FRAME];
    int out_len = 0;
    int s_bit = 0;

    for (ssize_t i = 1; i < len - 1 && out_len < MAX_FRAME; i++) {
        uint8_t b = data[i];
        if (b == COBS_STUFF) {
            b = COBS_DELIMITER;
        } else if ((b & 0x80) && (i == 1 || data[i - 1] == COBS_DELIMITER)) {
            s_bit = 1;
            b = b & 0x7F;
        }
        decoded[out_len++] = b;
    }

    *s_bit_out = s_bit;
    return cons(out_len > 0 ? decoded[0] : 0, out_len > 1 ? decoded[1] : 0);
}

static void send_response(int fd, struct sockaddr_in *client, socklen_t client_len,
                          Pair sid, int s_bit, int holonomy) {
    uint8_t response[5];
    response[0] = 0x01;
    response[1] = (sid >> 8) & 0xFF;
    response[2] = sid & 0xFF;
    response[3] = (uint8_t)s_bit;
    response[4] = (uint8_t)holonomy;

    sendto(fd, response, sizeof(response), 0,
           (struct sockaddr *)client, client_len);
}

static int run_self_test(void) {
    /* 1. Verify COBS decode with s_bit=1 (0x80 | 0x42 = 0xC2, 0x42) -> 0x4242 */
    uint8_t frame[4] = { COBS_DELIMITER, 0x80 | 0x42, 0x42, COBS_DELIMITER };
    int s_bit = 0;
    Pair val = cobs_decode(frame, sizeof(frame), &s_bit);
    if (val != 0x4242 || s_bit != 1) {
        fprintf(stderr, "COBS decode failed: val=0x%04X s_bit=%d\n", val, s_bit);
        return 1;
    }

    /* 2. Verify UDP loopback roundtrip on ephemeral port */
    int srv = socket(AF_INET, SOCK_DGRAM, 0);
    int cli = socket(AF_INET, SOCK_DGRAM, 0);
    if (srv < 0 || cli < 0) return 1;

    struct sockaddr_in addr = {
        .sin_family = AF_INET,
        .sin_port = 0,
        .sin_addr.s_addr = htonl(INADDR_LOOPBACK)
    };
    if (bind(srv, (struct sockaddr *)&addr, sizeof(addr)) < 0) return 1;

    socklen_t alen = sizeof(addr);
    getsockname(srv, (struct sockaddr *)&addr, &alen);

    sendto(cli, frame, sizeof(frame), 0, (struct sockaddr *)&addr, alen);

    uint8_t pkt[64];
    struct sockaddr_in from;
    socklen_t flen = sizeof(from);
    ssize_t n = recvfrom(srv, pkt, sizeof(pkt), 0, (struct sockaddr *)&from, &flen);
    if (n != 4) return 1;

    int rx_s = 0;
    Pair rx_val = cobs_decode(pkt, n, &rx_s);
    Pair res = K(rx_val, CONSTITUTIONAL_C);
    Pair sid = compute_sid(res);
    int hol = holonomy_of(res);
    send_response(srv, &from, flen, sid, rx_s, hol);

    uint8_t resp[5];
    ssize_t rn = recvfrom(cli, resp, sizeof(resp), 0, NULL, NULL);
    close(srv);
    close(cli);

    Pair resp_sid = cons(resp[1], resp[2]);
    if (rn != 5 || resp[0] != 0x01 || resp_sid != sid || resp[3] != 1) {
        fprintf(stderr, "UDP loopback response mismatch\n");
        return 1;
    }

    printf("[OK] Tetra-Node COBS/UDP loopback verified: val=0x%04X -> res=0x%04X -> SID=0x%04X (s_bit=%d, hol=%d, ctx_inv=%d)\n",
           rx_val, res, resp_sid, resp[3], resp[4], is_context_invariant(rx_val));
    return 0;
}

int main(int argc, char **argv) {
    if (argc > 1 && strcmp(argv[1], "--self-test") == 0) {
        return run_self_test();
    }

    int port = PORT;
    if (argc > 1) port = atoi(argv[1]);

    int sock = socket(AF_INET, SOCK_DGRAM, 0);
    if (sock < 0) {
        perror("socket");
        return 1;
    }

    struct sockaddr_in server = {
        .sin_family = AF_INET,
        .sin_port = htons(port),
        .sin_addr = { INADDR_ANY }
    };

    if (bind(sock, (struct sockaddr *)&server, sizeof(server)) < 0) {
        perror("bind");
        return 1;
    }

    printf("TETRA-NODE listening on UDP port %d\n", port);
    printf("Kernel K(p,C) = rotl(p,1) ^ rotl(p,3) ^ rotr(p,2) ^ C\n");
    printf("Constitutional constant: 0x%02X\n", CONSTITUTIONAL_C);
    fflush(stdout);

    uint8_t packet[MAX_PACKET];
    struct sockaddr_in client;
    socklen_t client_len = sizeof(client);

    while (1) {
        ssize_t n = recvfrom(sock, packet, sizeof(packet), 0,
                             (struct sockaddr *)&client, &client_len);
        if (n < 2) continue;

        int s_bit;
        Pair value = cobs_decode(packet, n, &s_bit);

        Pair result = K(value, CONSTITUTIONAL_C);
        Pair sid = compute_sid(result);
        int holonomy = holonomy_of(result);

        printf("Received: len=%zd, s_bit=%d, value=0x%04X -> result=0x%04X, SID=0x%04X, hol=%d\n",
               n, s_bit, value, result, sid, holonomy);
        fflush(stdout);

        send_response(sock, &client, client_len, sid, s_bit, holonomy);
    }

    return 0;
}
