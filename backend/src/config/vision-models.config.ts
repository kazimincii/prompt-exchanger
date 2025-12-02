/**
 * Vision Models Configuration
 * Segment Anything + CLIP Pipeline for Image Analysis
 *
 * This file defines the model selection, versions, and licenses
 * for the image analysis pipeline.
 */

export const VISION_MODELS_CONFIG = {
  // Segment Anything Model (SAM) Configuration
  segmentAnything: {
    modelName: 'facebook/sam-vit-huge',
    version: '1.0',
    license: 'Apache-2.0',
    provider: 'Meta AI',
    description: 'Segment Anything Model for object segmentation and detection',
    repositoryUrl: 'https://github.com/facebookresearch/segment-anything',

    // Model variants
    variants: {
      huge: {
        name: 'sam-vit-huge',
        parameters: '632M',
        recommended: true,
        useCase: 'Production - Best quality',
      },
      large: {
        name: 'sam-vit-large',
        parameters: '312M',
        recommended: false,
        useCase: 'Balanced performance and quality',
      },
      base: {
        name: 'sam-vit-base',
        parameters: '91M',
        recommended: false,
        useCase: 'Fast inference, lower quality',
      },
    },

    // Selected variant for production
    selectedVariant: 'huge',

    // Model capabilities
    capabilities: [
      'Zero-shot object segmentation',
      'Interactive segmentation with prompts',
      'Automatic mask generation',
      'Multi-object detection',
    ],
  },

  // CLIP Model Configuration
  clip: {
    modelName: 'openai/clip-vit-large-patch14',
    version: '1.0',
    license: 'MIT',
    provider: 'OpenAI',
    description: 'CLIP model for image-text matching and semantic understanding',
    repositoryUrl: 'https://github.com/openai/CLIP',

    // Model variants
    variants: {
      large: {
        name: 'clip-vit-large-patch14',
        parameters: '428M',
        recommended: true,
        useCase: 'Production - Best semantic understanding',
      },
      base: {
        name: 'clip-vit-base-patch32',
        parameters: '151M',
        recommended: false,
        useCase: 'Faster inference',
      },
    },

    // Selected variant for production
    selectedVariant: 'large',

    // Model capabilities
    capabilities: [
      'Image-text similarity scoring',
      'Zero-shot image classification',
      'Semantic search',
      'Object and style recognition',
      'Color palette extraction',
    ],
  },

  // Pipeline Configuration
  pipeline: {
    // Integration mode
    mode: 'sequential', // SAM first, then CLIP

    // Processing options
    batchSize: 4,
    maxImageSize: 1024,
    minImageSize: 224,

    // Output format
    outputFormat: {
      masks: true,
      boundingBoxes: true,
      semanticTags: true,
      colorPalette: true,
      description: true,
      confidence: true,
    },

    // Performance thresholds
    thresholds: {
      maskConfidence: 0.7,
      clipSimilarity: 0.25,
      minObjectSize: 0.01, // 1% of image area
    },
  },

  // License Compliance
  licenseInfo: {
    segmentAnything: {
      type: 'Apache-2.0',
      url: 'https://www.apache.org/licenses/LICENSE-2.0',
      commercialUse: true,
      attribution: 'Meta Platforms, Inc. and affiliates',
      requiresNotice: true,
    },
    clip: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
      commercialUse: true,
      attribution: 'OpenAI',
      requiresNotice: true,
    },
  },

  // Version Lock
  versionLock: {
    lastUpdated: '2025-11-28',
    lockedVersions: {
      'facebook/sam-vit-huge': '1.0',
      'openai/clip-vit-large-patch14': '1.0',
    },
    updatePolicy: 'manual', // 'manual' | 'auto-patch' | 'auto-minor'
    testRequired: true,
  },
} as const;

// Type exports
export type VisionModelVariant = 'huge' | 'large' | 'base';
export type PipelineMode = 'sequential' | 'parallel';
export type OutputFormat = typeof VISION_MODELS_CONFIG.pipeline.outputFormat;

// Helper functions
export const getSelectedSAMModel = () => {
  const { segmentAnything } = VISION_MODELS_CONFIG;
  const variant = segmentAnything.variants[segmentAnything.selectedVariant];
  return {
    name: variant.name,
    fullName: `${segmentAnything.modelName}-${variant.name}`,
    version: segmentAnything.version,
    license: segmentAnything.license,
  };
};

export const getSelectedCLIPModel = () => {
  const { clip } = VISION_MODELS_CONFIG;
  const variant = clip.variants[clip.selectedVariant];
  return {
    name: variant.name,
    fullName: `${clip.modelName}`,
    version: clip.version,
    license: clip.license,
  };
};

export const validateModelLicenses = () => {
  const { licenseInfo } = VISION_MODELS_CONFIG;

  const licenses = [
    {
      model: 'Segment Anything',
      ...licenseInfo.segmentAnything,
    },
    {
      model: 'CLIP',
      ...licenseInfo.clip,
    },
  ];

  const validationResult = {
    valid: true,
    commercialUseAllowed: licenses.every(l => l.commercialUse),
    attributionRequired: licenses.filter(l => l.requiresNotice),
    licenses,
  };

  return validationResult;
};
