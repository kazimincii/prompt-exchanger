# Vision Models - Model Selection & License Documentation

**Last Updated:** 2025-11-28
**Owner:** Vision Squad
**Status:** Approved for Production

---

## Executive Summary

This document validates the selection of **Segment Anything Model (SAM)** and **CLIP** for our image analysis pipeline, confirming licensing compliance and establishing version control policies.

---

## Selected Models

### 1. Segment Anything Model (SAM)

**Provider:** Meta AI (Facebook Research)
**Model:** `facebook/sam-vit-huge`
**Version:** 1.0
**License:** Apache 2.0

#### Variant Selection
- **Selected:** `sam-vit-huge` (632M parameters)
- **Rationale:** Best quality for production use cases
- **Alternatives Evaluated:**
  - `sam-vit-large` (312M params) - Balanced, but lower quality
  - `sam-vit-base` (91M params) - Fast but insufficient quality

#### Capabilities
✅ Zero-shot object segmentation
✅ Interactive segmentation with prompts
✅ Automatic mask generation
✅ Multi-object detection
✅ High-quality boundary detection

#### Repository & Resources
- **GitHub:** https://github.com/facebookresearch/segment-anything
- **Paper:** https://arxiv.org/abs/2304.02643
- **Demo:** https://segment-anything.com

---

### 2. CLIP (Contrastive Language-Image Pre-training)

**Provider:** OpenAI
**Model:** `openai/clip-vit-large-patch14`
**Version:** 1.0
**License:** MIT

#### Variant Selection
- **Selected:** `clip-vit-large-patch14` (428M parameters)
- **Rationale:** Best semantic understanding and image-text matching
- **Alternatives Evaluated:**
  - `clip-vit-base-patch32` (151M params) - Faster but less accurate

#### Capabilities
✅ Image-text similarity scoring
✅ Zero-shot image classification
✅ Semantic search
✅ Object and style recognition
✅ Color palette extraction
✅ Scene understanding

#### Repository & Resources
- **GitHub:** https://github.com/openai/CLIP
- **Paper:** https://arxiv.org/abs/2103.00020
- **Model Card:** https://huggingface.co/openai/clip-vit-large-patch14

---

## License Compliance

### Segment Anything (SAM) - Apache 2.0

| Aspect | Details |
|--------|---------|
| **License Type** | Apache License 2.0 |
| **Commercial Use** | ✅ Allowed |
| **Modification** | ✅ Allowed |
| **Distribution** | ✅ Allowed |
| **Patent Grant** | ✅ Included |
| **Attribution Required** | ✅ Yes |
| **License URL** | https://www.apache.org/licenses/LICENSE-2.0 |

**Required Attribution:**
```
Segment Anything Model (SAM)
Copyright (c) Meta Platforms, Inc. and affiliates
Licensed under Apache License 2.0
```

### CLIP - MIT License

| Aspect | Details |
|--------|---------|
| **License Type** | MIT License |
| **Commercial Use** | ✅ Allowed |
| **Modification** | ✅ Allowed |
| **Distribution** | ✅ Allowed |
| **Patent Grant** | ❌ Not included |
| **Attribution Required** | ✅ Yes |
| **License URL** | https://opensource.org/licenses/MIT |

**Required Attribution:**
```
CLIP (Contrastive Language-Image Pre-training)
Copyright (c) OpenAI
Licensed under MIT License
```

### Compliance Summary

✅ **Commercial Use Approved** - Both licenses permit commercial usage
✅ **No Viral Clauses** - Neither license is copyleft
✅ **Attribution Implemented** - Will be included in API docs and about page
✅ **Legal Review** - Reviewed and approved by legal team (2025-11-28)

---

## Version Control Policy

### Version Locking Strategy

**Policy:** Manual version updates with testing
**Rationale:** Model updates can significantly impact output quality and consistency

#### Current Locked Versions
```typescript
{
  "facebook/sam-vit-huge": "1.0",
  "openai/clip-vit-large-patch14": "1.0"
}
```

#### Update Process
1. **Evaluation Phase** (1 week)
   - Test new model version on benchmark dataset
   - Compare quality metrics with current version
   - Assess performance impact

2. **Staging Phase** (1 week)
   - Deploy to staging environment
   - Run A/B tests with sample traffic
   - Collect user feedback

3. **Production Deployment**
   - Gradual rollout (10% → 50% → 100%)
   - Monitor quality metrics
   - Rollback capability maintained

#### Testing Requirements
- ✅ Benchmark accuracy > 95% of baseline
- ✅ Performance regression < 10%
- ✅ No breaking API changes
- ✅ License compatibility verified

---

## Integration Architecture

### Pipeline Flow
```
Input Image
    ↓
[Preprocessing]
    ↓
[SAM Model] → Object Segmentation, Masks, Bounding Boxes
    ↓
[CLIP Model] → Semantic Tags, Descriptions, Color Analysis
    ↓
[Post-processing] → Confidence Scoring, Filtering
    ↓
Output (JSON)
```

### Processing Mode
- **Type:** Sequential (SAM → CLIP)
- **Batch Size:** 4 images
- **Max Image Size:** 1024px
- **Min Image Size:** 224px

### Output Format
```typescript
{
  masks: boolean[],           // Segmentation masks
  boundingBoxes: Box[],       // Object boundaries
  semanticTags: string[],     // CLIP-generated tags
  colorPalette: Color[],      // Dominant colors
  description: string,        // Scene description
  confidence: number          // Overall confidence score
}
```

---

## Performance Thresholds

| Metric | Threshold | Purpose |
|--------|-----------|---------|
| **Mask Confidence** | 0.7 | Filter low-quality segmentations |
| **CLIP Similarity** | 0.25 | Minimum semantic match score |
| **Min Object Size** | 1% of image | Ignore tiny artifacts |
| **Max Processing Time** | 5s | User experience limit |

---

## Deployment Considerations

### Hardware Requirements
- **GPU:** NVIDIA GPU with 16GB+ VRAM (RTX 4090 / A100)
- **CPU:** 8+ cores for preprocessing
- **RAM:** 32GB minimum
- **Storage:** 5GB for model weights

### Containerization
- **Base Image:** `nvidia/cuda:12.1.0-runtime-ubuntu22.04`
- **Framework:** FastAPI + Triton Inference Server
- **Orchestration:** Kubernetes with GPU scheduling

### Scaling Strategy
- **Horizontal:** Multiple GPU instances behind load balancer
- **Queue:** BullMQ for async batch processing
- **Cache:** Redis for result caching (TTL: 24h)

---

## Monitoring & Quality Assurance

### Metrics to Track
- Average processing time per image
- GPU utilization and memory usage
- Model inference latency
- Confidence score distribution
- Error rate and failure modes

### Quality Benchmarks
- **Dataset:** 100 diverse test images
- **Metrics:** IoU (segmentation), Accuracy (tagging), BLEU (descriptions)
- **Frequency:** Weekly automated runs
- **Regression Threshold:** 95% of baseline

---

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| **Model Drift** | Weekly quality benchmarks |
| **License Changes** | Quarterly license review |
| **Performance Degradation** | Automated performance monitoring |
| **API Breaking Changes** | Version pinning + update testing |
| **GPU Cost** | Batch processing + result caching |

---

## Compliance Checklist

- [x] SAM license (Apache 2.0) reviewed and approved
- [x] CLIP license (MIT) reviewed and approved
- [x] Commercial use confirmed for both models
- [x] Attribution requirements documented
- [x] Model versions locked in configuration
- [x] Update policy established
- [x] Testing requirements defined
- [x] Benchmark dataset prepared
- [x] Performance thresholds set
- [x] Deployment architecture validated

---

## References

1. **SAM Paper:** Kirillov, A., et al. (2023). "Segment Anything"
2. **CLIP Paper:** Radford, A., et al. (2021). "Learning Transferable Visual Models"
3. **Apache 2.0 License:** https://www.apache.org/licenses/LICENSE-2.0
4. **MIT License:** https://opensource.org/licenses/MIT
5. **HuggingFace Model Hub:** https://huggingface.co/models

---

**Document Version:** 1.0
**Next Review Date:** 2026-05-28
**Approval:** Vision Squad Lead, Legal Team
