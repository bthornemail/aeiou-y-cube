#ifndef TETRA_BLOCK_H
#define TETRA_BLOCK_H

#include <stdint.h>

typedef uint16_t Pair;

#define cons(a,d) ((Pair)((((a) & 0xFF) << 8) | ((d) & 0xFF)))
#define car(p)    (((p) >> 8) & 0xFF)
#define cdr(p)    ((p) & 0xFF)

#define CONSTITUTIONAL_C 0x1D

static inline Pair rotl16(Pair x, int n) {
    n &= 15;
    return (Pair)((x << n) | (x >> (16 - n)));
}

static inline Pair rotr16(Pair x, int n) {
    n &= 15;
    return (Pair)((x >> n) | (x << (16 - n)));
}

static inline Pair K(Pair p, Pair C) {
    return rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ C;
}

#endif /* TETRA_BLOCK_H */
