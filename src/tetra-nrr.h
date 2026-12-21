#ifndef TETRA_NRR_H
#define TETRA_NRR_H

#include <stdint.h>
#include "tetra-block.h"

#define NRR_MAGIC       0x4E525231u /* "NRR1" */
#define NRR_VERSION     1u
#define NRR_MAX_ENTRIES 64
#define NRR_MAX_CONTENT 256

typedef struct {
    uint32_t magic;
    uint32_t version;
    uint32_t entry_count;
    Pair     root_sid;
    Pair     tip_sid;
    Pair     genesis_sid;
} NRRHeader;

typedef struct {
    Pair     entry_sid;
    Pair     prev_sid;
    Pair     confirm_sid;
    uint8_t  flags;
    uint32_t issuer;
    uint64_t timestamp;
    uint16_t content_len;
    char     content[NRR_MAX_CONTENT];
} NRREntry;

typedef struct {
    NRRHeader header;
    uint32_t  count;
    NRREntry  entries[NRR_MAX_ENTRIES];
} NRRLog;

static inline Pair nrr_genesis(void) {
    return K(0x1681, CONSTITUTIONAL_C);
}

#endif /* TETRA_NRR_H */
