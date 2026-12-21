#define _POSIX_C_SOURCE 200809L
/*
 * TETRA-GNOMON-ANIM — GNOMON 8-Step Cycle Animation (Terminal)
 *
 * Renders the 8-step GNOMON cycle in ASCII art and RGB 256-color light projection.
 *
 * COMPILE:
 *   gcc -o tetra-gnomon-anim src/tetra-gnomon-anim.c -lm
 *
 * RUN:
 *   ./tetra-gnomon-anim          # Interactive 8-step terminal animation
 *   ./tetra-gnomon-anim --once   # Single 8-step cycle verification & exit
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <unistd.h>
#include <stdint.h>

typedef uint16_t Pair;

#define cons(a,d) ((((a) & 0xFF) << 8) | ((d) & 0xFF))
#define car(p)    (((p) >> 8) & 0xFF)
#define cdr(p)    ((p) & 0xFF)

#define CONSTITUTIONAL_C  0x1D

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

#define GNOMON_STEPS 8

typedef struct {
    Pair state;
    Pair sid;
    float r, g, b;
    char symbol;
} GnomonStep;

static void compute_gnomon(Pair seed, GnomonStep* steps) {
    Pair current = seed;
    const char symbols[] = "●◐○◑○◐●○";

    for (int i = 0; i < GNOMON_STEPS; i++) {
        steps[i].state = current;
        steps[i].sid = K(current, CONSTITUTIONAL_C);

        uint8_t b0 = car(current);
        uint8_t b1 = cdr(current);
        steps[i].r = (float)((b0 >> 4) & 0xF) / 15.0f;
        steps[i].g = (float)(b0 & 0xF) / 15.0f;
        steps[i].b = (float)((b1 >> 4) & 0xF) / 15.0f;
        steps[i].symbol = symbols[i];

        current = K(current, CONSTITUTIONAL_C);
    }
}

static void clear_screen(void) {
    printf("\033[2J\033[H");
}

static void set_color(float r, float g, float b) {
    int ri = (int)(r * 5);
    int gi = (int)(g * 5);
    int bi = (int)(b * 5);
    int color = 16 + ri * 36 + gi * 6 + bi;
    printf("\033[38;5;%dm", color);
}

static void reset_color(void) {
    printf("\033[0m");
}

static void draw_gnomon_ascii(GnomonStep* steps, int current_step) {
    clear_screen();

    printf("═══ TETRA GNOMON ANIMATION ═══\n");
    printf("Period: %d steps\n\n", GNOMON_STEPS);

    for (int i = 0; i < GNOMON_STEPS; i++) {
        float angle = (float)i / GNOMON_STEPS * 6.28318f;
        int x = (int)(40 + 30 * cosf(angle));
        int y = (int)(12 + 10 * sinf(angle));

        printf("\033[%d;%dH", y, x);

        if (i == current_step) {
            set_color(steps[i].r, steps[i].g, steps[i].b);
            printf("●");
        } else {
            set_color(steps[i].r * 0.5f, steps[i].g * 0.5f, steps[i].b * 0.5f);
            printf("○");
        }
    }

    reset_color();

    printf("\033[22;1H");
    printf("Current Step: %d\n", current_step);
    printf("State: 0x%04X (car=0x%02X, cdr=0x%02X)\n",
           steps[current_step].state,
           car(steps[current_step].state),
           cdr(steps[current_step].state));
    printf("SID:   0x%04X\n", steps[current_step].sid);

    printf("\nState evolution:\n");
    for (int i = 0; i < GNOMON_STEPS; i++) {
        if (i == current_step) {
            set_color(steps[i].r, steps[i].g, steps[i].b);
            printf("█");
        } else {
            printf("░");
        }
    }
    reset_color();
    printf("\n");

    printf("\nKernel: K(p,C) = rotl(p,1) ^ rotl(p,3) ^ rotr(p,2) ^ C\n");
    printf("Constitutional constant: 0x%02X\n", CONSTITUTIONAL_C);

    fflush(stdout);
}

int main(int argc, char** argv) {
    int once = (argc > 1 && strcmp(argv[1], "--once") == 0);
    Pair seed = cons(0x42, 0x42);

    GnomonStep steps[GNOMON_STEPS];
    compute_gnomon(seed, steps);

    /* Verify exact period-8 return to seed */
    if (steps[GNOMON_STEPS - 1].sid != seed) {
        fprintf(stderr, "Period-8 closure failed for seed 0x%04X\n", seed);
        return 1;
    }

    if (once) {
        printf("═══ TETRA GNOMON 8-STEP CYCLE (seed=0x%04X, C=0x%02X) ═══\n", seed, CONSTITUTIONAL_C);
        for (int i = 0; i < GNOMON_STEPS; i++) {
            printf("  step %d: state=0x%04X -> SID=0x%04X | RGB=(%.2f, %.2f, %.2f)\n",
                   i, steps[i].state, steps[i].sid, steps[i].r, steps[i].g, steps[i].b);
        }
        printf("[OK] Tetra-Gnomon period-8 RGB light projection verified\n");
        return 0;
    }

    int step = 0;
    while (1) {
        draw_gnomon_ascii(steps, step);
        usleep(500000);
        step = (step + 1) % GNOMON_STEPS;
    }

    return 0;
}
