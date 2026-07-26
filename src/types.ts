export interface DominantColor {
  hex: string;
  name: string;
  percentage: number;
}

export interface DetectedObject {
  label: string;
  confidence: number;
}

export interface TextualFeatureExtraction {
  semanticKeywords: { keyword: string; weight: number }[];
  algorithmKeywords: string; // "TF-IDF Vectorizer"
  sentiment: {
    label: "Positive" | "Neutral" | "Negative" | "High Arousal";
    compoundScore: number; // e.g. +0.84
    positiveScore: number;
    neutralScore: number;
    negativeScore: number;
    algorithmSentiment: string; // "VADER / SpaCy"
  };
}

export interface VisualFeatureExtraction {
  dominantColors: DominantColor[];
  algorithmColors: string; // "K-Means Clustering / OpenCV"
  detectedObjects: DetectedObject[];
  algorithmObjects: string; // "Pre-trained CNN (ResNet / YOLO)"
  clipEmbeddingDimension: number; // 512
}

export interface MetadataFeatureExtraction {
  temporalStamp: {
    dayOfWeek: string;
    publishTimeUtc: string;
    optimalWindowScore: number; // e.g. 94/100
    algorithmTemporal: string; // "Python datetime extraction"
  };
  engagementVelocity: {
    initialLikesPerMin: number;
    initialSharesPerMin: number;
    accelerationRate: string; // "+28.4% / 15m"
    algorithmVelocity: string; // "Statistical Rate of Change"
  };
  userProfiler: {
    followerReachIndex: number;
    historicalAuthorityWeight: number;
  };
}

export interface ModelPipelineBreakdown {
  fusionLayer: string; // "Hierarchical 3-Level Fusion Layer (Level 1 & 2 Fusion)"
  ensembleModels: {
    catBoostProb: number;
    mlpNeuralNetProb: number;
    level3MetaLearnerScore: number;
  };
}

export interface FeatureExtractionTableItem {
  modality: "Textual" | "Visual" | "Metadata";
  extractedFeature: string;
  description: string;
  algorithmTool: string;
}

export interface SoftwareDetailItem {
  component: string;
  techStack: string;
}

export interface PredictionResult {
  viralityScore: number;
  sentiment: string;
  engagementProbability: number;
  confidence: number;
  reachForecast: string;
  explainableAI: string[];
  hashtagIntelligence: string[];
  suggestedHooks: string[];
  
  // Multimodal Research Feature Extractions matching research paper specs
  textualFeatures: TextualFeatureExtraction;
  visualFeatures: VisualFeatureExtraction;
  metadataFeatures: MetadataFeatureExtraction;
  pipelineBreakdown: ModelPipelineBreakdown;
  
  mocked?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface PricingTier {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular: boolean;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  quote: string;
  rating: number;
}

export interface FeatureItem {
  title: string;
  description: string;
  iconName: string;
  glowColor: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  description: string;
  status: "idle" | "processing" | "completed";
}

export interface ShapFeature {
  featureName: string;
  modality: "Visual" | "Textual" | "Metadata";
  shapValue: number; // positive or negative
  description: string;
}

export interface ConfusionMatrixData {
  actualViralPredictedViral: number; // True Positive
  actualViralPredictedNonViral: number; // False Negative
  actualNonViralPredictedViral: number; // False Positive
  actualNonViralPredictedNonViral: number; // True Negative
}

export interface RocCurvePoint {
  fpr: number; // False Positive Rate (0 to 1)
  tpr: number; // True Positive Rate (0 to 1)
  baseline: number;
}

export interface CorrelationItem {
  featureA: string;
  featureB: string;
  correlation: number; // -1 to +1
}

export interface PastPredictionHistoryItem {
  id: string;
  timestamp: string;
  platform: string;
  captionSnippet: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
  postingTime: string;
  viralityScore: number;
  confidence: number;
  performanceCategory: string;
}

export interface PredictionInputState {
  imageUrl: string;
  caption: string;
  hashtags: string;
  platform: "TikTok" | "Instagram" | "Twitter / X" | "LinkedIn" | "YouTube Shorts";
  likes: number;
  comments: number;
  shares: number;
  followers: number;
  postingTime: string;
}

export interface ModelMetric {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}


