# Deny Everything: The Golden Retriever and the Sofa

[![make.fun competition](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/c/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/vansouthrace/retriever-sofa-dec15/rank.svg)](https://make.fun/c/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/vansouthrace/retriever-sofa-dec15/reward.svg)](https://make.fun/c/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)

An editorial cartoon of a golden retriever sitting proudly in the crater of an
exploded sofa cushion, denying everything. Entered in the make.fun competition:
https://make.fun/c/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f

## The cartoon

The retriever sits in the crater of the middle cushion wearing a wig and a
moustache of stuffing, one paw raised in an oath of innocence, fluff footprints
trailing away in both directions. A crooked picture frame and a fluff-topped
lamp shade complete the evidence. No caption; the denial is the joke.

## Run

`main.ts` draws the 1024x1024 cartoon pixel by pixel and encodes the PNG itself
(Node `zlib` only, no dependencies, no external assets), writing `entry.png` to
`MAKEFUN_OUTPUT_DIR` (default `/output`). The drawing is deterministic: the same
seed produces the identical image on every run.
