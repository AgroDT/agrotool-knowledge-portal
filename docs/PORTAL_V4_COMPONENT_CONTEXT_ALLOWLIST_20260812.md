# Portal v4 component-context allowlist — 2026-08-12

## Status and decision

Status: **owner-confirmed input for a v4 preview; not a stable activation and not interface acceptance**.

On 2026-08-12 the project owner confirmed the preliminary 20-row matrix with
the following exact scope:

> Подтверждаю предварительную матрицу как последние публично документированные
> контексты. Использовать связанные evidence/source из v3 и явно указать, что
> это не доказательство текущей реализации, качества или полевой валидности.

The decision applies only to the default version context used to resolve each
active component and each independent system line. It does not change the
underlying v3 state events, evidence summaries, sources, works, people, groups,
graphs, or scientific classifications.

## Epistemic boundary

Every resulting context must remain visibly qualified in Russian and English:

- it is the latest **publicly documented** context confirmed by the project
  owner on 2026-08-12;
- its linked evidence and source are the existing public v3 bibliographic
  evidence for the selected state event;
- it does **not** establish current implementation or current software/data
  availability;
- it does **not** establish implementation quality, scientific validity, or
  field suitability;
- it is not independent validation of the model or its implementation.

These limitations are data fields and release-manifest warnings, not only
documentation prose. The portal must present them with every selected context.

## Frozen inputs

- Machine-readable decision:
  [`release-inputs/portal-v4-component-context-allowlist-20260812.json`](../release-inputs/portal-v4-component-context-allowlist-20260812.json)
- Input SHA-256:
  `2e1c156c82ef76889043203946c6af16c328f78da2da86534d244d5040e78cca`
- Base immutable release: `3.0.0+20260808`
- Base `release.json` SHA-256:
  `b2cfd540e6d8ad7d163838dd093b365ae183440890ccc35fc7d90f4d91fd061c`
- Evidence hierarchy: `1.0.0`
- Selection algorithm:
  `owner-confirmed-component-version-context-1.0.0`
- Preview release: `4.0.0-rc.1+20260812`

The machine-readable file is the authoritative selection input. This report is
the human-readable decision record.

## Confirmed matrix

| Component | Line | Target version | Scheme | Selected v3 event | Evidence | Source |
|---|---|---|---|---|---|---|
| `CMPBIOMASS` | data | `component_continuation_2019` | opaque | `CSE3DAC1DC6A7380741` | `E01DF461A87834CDE` | `S000328` |
| `CMPBIOMASS` | scientific_model | `4.0.0` | semver | `CSEAB90374DAC515FD4` | `E0CF4E2C691379C6F` | `S000082` |
| `CMPBIOMASS` | software | `4.0.0` | semver | `CSE2434B329496D67F5` | `E846C2512709E4975` | `S000082` |
| `CMPBIOMASS` | validation | `4.0.0` | semver | `CSE6A5C44E4D76F5DBF` | `ECB39642E17B367A2` | `S000082` |
| `CMPCALIBRATION` | data | `version_not_stated` | opaque | `CSE81299E49942D4017` | `EC52C9C7CA1A9FA8E` | `S000222` |
| `CMPCALIBRATION` | scientific_model | `4.0.0` | semver | `CSE2D3DA908D7ED4C45` | `E3797FED3E66BF3A4` | `S000082` |
| `CMPCALIBRATION` | software | `4.0.0` | semver | `CSEDB0416C2B208AC54` | `ED673344AC8C97833` | `S000082` |
| `CMPCALIBRATION` | validation | `4.0.0` | semver | `CSE80C31D8092D0B79F` | `EA2DD20E7C1436716` | `S000082` |
| `CMPEXPERIMENTAL` | data | `component_continuation_2019` | opaque | `CSE8E58ED74F86052E7` | `ED66E9E84F79BCCA1` | `S000328` |
| `CMPEXPERIMENTAL` | scientific_model | `macsur_2017` | opaque | `CSE10429C9BE3D54884` | `EC0EE801D8E50E441` | `S000378` |
| `CMPEXPERIMENTAL` | software | `agrotool_unspecified_2015` | opaque | `CSEBCE7A61D4894F704` | `EDE7D632B4FFE51AC` | `S000708` |
| `CMPEXPERIMENTAL` | validation | `macsur_2017` | opaque | `CSE411C3147E77A486D` | `EC9271B4631933924` | `S000378` |
| `CMPFORECASTING` | data | `component_continuation_2019` | opaque | `CSEAB9D973943492F3A` | `E1FE0B4FAF85B01F1` | `S000328` |
| `CMPFORECASTING` | scientific_model | `4.0.0` | semver | `CSE2024024ABE571793` | `E8D4125B890217387` | `S000082` |
| `CMPFORECASTING` | software | `4.0.0` | semver | `CSE3E1C472449FD99ED` | `E85201ED2C9215053` | `S000082` |
| `CMPFORECASTING` | validation | `4.0.0` | semver | `CSE11CD97129B9F7ACA` | `EE1E9D7FA79C865BA` | `S000082` |
| `CMPSOILWATER` | data | `component_continuation_2019` | opaque | `CSEA90BF7EFA25D31DF` | `E68ACDA1B335D2155` | `S000328` |
| `CMPSOILWATER` | scientific_model | `3.5.0` | semver | `CSEDC5EE7F54E457019` | `E6B91248519EDDF2D` | `S000540` |
| `CMPSOILWATER` | software | `soil_water_component_2014` | opaque | `CSE569B8AD26869DE61` | `E7C717B9FFB11EC06` | `S000718` |
| `CMPSOILWATER` | validation | `agrotool_unspecified_2017` | opaque | `CSE14F0983341B520A9` | `E387671FB2C9C40A6` | `S000776` |

## Deterministic transformation and gates

The builder
[`scripts/build-v4-component-context-release.mjs`](../scripts/build-v4-component-context-release.mjs):

1. verifies the frozen base-manifest hash;
2. requires exactly one default context for every active component × line;
3. verifies exact version applicability and the hierarchy version against the
   selected v3 event;
4. copies the event's public evidence/source identifiers without adding or
   crawling information;
5. carries the remaining v3 scientific JSON, CSV, GraphML, and graph JSON
   byte-for-byte;
6. emits the explicit limitations in every context and in the release manifest;
7. regenerates release-bound static graph alternatives, the artifact inventory,
   hashes, and checksums deterministically.

The gate
[`scripts/check-v4-component-context-release.mjs`](../scripts/check-v4-component-context-release.mjs)
requires two independent builds to be byte-identical, compares the committed
preview to that build, validates all release schemas and references, verifies
the v3 scientific payload is unchanged, and rechecks every allowlist-to-event
evidence/source binding.

The v4 schema also has a regression test for both `semver` and `opaque` version
schemes. The `opaque` value is an evidence label and must never be interpreted
as semantic version ordering.

The production build gate
[`scripts/check-v4-component-context-portal-build.mjs`](../scripts/check-v4-component-context-portal-build.mjs)
also requires the v4 candidate home page to expose the exact preview release,
schema and corpus counts, and rejects a preview mislabeled as `PUBLIC`.

## Publication sequence and remaining gates

1. Publish `4.0.0-rc.1+20260812` in a bounded GitHub pull request and require
   exact-head CI.
2. After explicit merge approval, deploy it as the beta data pointer and verify
   the live release ID, manifest hash, routes, and non-unknown resolver states.
3. Complete the dated owner D-48/D-49 five-flow acceptance against that exact
   deployed build.
4. Only then build and finalize stable `4.0.0+20260812` through the two-commit
   release protocol and activate a stable UI build.

Until steps 2–4 are complete, the UI remains `beta / not_accepted`; this
allowlist confirmation alone is not permission to label the portal stable.

## Governing references

- [`TECHNICAL_SPECIFICATION.md`](TECHNICAL_SPECIFICATION.md)
- [`PROJECT_DECISIONS.md`](PROJECT_DECISIONS.md)
- [`PUBLIC_DATA_CONTRACT.md`](PUBLIC_DATA_CONTRACT.md)
- [`RESEARCH_GRAPH_METHOD.md`](RESEARCH_GRAPH_METHOD.md)
- [`PORTAL_ARCHITECTURE.md`](PORTAL_ARCHITECTURE.md)
- [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md)
- [`RELEASE_GOVERNANCE.md`](RELEASE_GOVERNANCE.md)
