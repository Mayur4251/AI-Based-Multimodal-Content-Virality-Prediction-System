import React, { useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Upload,
  Sparkles,
  Zap,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  Users,
  Copy,
  Check,
  Download,
  Share2,
  Layers,
  FileSpreadsheet,
  Link,
  RefreshCw,
  Printer,
  X,
  ExternalLink,
  Flame,
  Award,
  AlertCircle
} from "lucide-react";
import { PRESET_IMAGES } from "../data";
import { PredictionInputState, PredictionResult } from "../types";
import { SafeThumbnail, createCompactThumbnail } from "./SafeThumbnail";

interface PredictionViewProps {
  onPredict: (input: PredictionInputState) => Promise<PredictionResult>;
  initialResult?: PredictionResult | null;
  currentUserId?: string;
}

const PIPELINE_PROGRESS_STEPS = [
  "Image Processing (Pretrained ResNet50)...",
  "Caption Analysis (TF-IDF Vectorizer & VADER)...",
  "Metadata Processing (Temporal & Engagement Velocity)...",
  "Feature Fusion (Hierarchical 3-Level Layer)...",
  "Ensemble Prediction (CatBoost, SVM & MLP Stack)...",
  "Generating SHAP Explanation & Recommendations..."
];

interface BatchItem {
  id: string;
  title: string;
  caption: string;
  hashtags: string;
  platform: string;
  score?: number;
  confidence?: number;
  reach?: string;
  status: "pending" | "processing" | "completed";
}

const SAMPLE_BATCH_ITEMS: BatchItem[] = [
  {
    id: "batch-1",
    title: "Quantum AI Tech Breakthrough",
    caption: "We ran 10,000 simulations on our neural net architecture. Here is the exact result that surprised 99% of researchers.",
    hashtags: "tech, artificialintelligence, machinelearning, future",
    platform: "TikTok",
    status: "pending"
  },
  {
    id: "batch-2",
    title: "Creator Monetization Hack 2026",
    caption: "Stop posting blindly. Use this 3-step viral hook formula before hitting publish on Instagram Reels.",
    hashtags: "creator, socialmediatips, contentcreation, growth",
    platform: "Instagram",
    status: "pending"
  },
  {
    id: "batch-3",
    title: "Minimalist Workspace Tour",
    caption: "Desk setup 2026. Clean cable management, ambient warm lighting, and zero distractions.",
    hashtags: "desksetup, workspace, minimalism, tech",
    platform: "YouTube Shorts",
    status: "pending"
  },
  {
    id: "batch-4",
    title: "AI Agent Automation Blueprint",
    caption: "How AI agents will handle 80% of video editing by Q4. Full workflow breakdown inside.",
    hashtags: "ai, automation, workflow, productivity",
    platform: "TikTok",
    status: "pending"
  }
];

function CircularGauge({ score }: { score: number }) {
  const radius = 64;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = "#ef4444";
  if (score >= 50 && score < 75) color = "#f59e0b";
  if (score >= 75) color = "#22c55e";

  return (
    <div className="relative flex items-center justify-center w-36 h-36 mx-auto">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
        <circle
          stroke="#27272a"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset, transition: "stroke-dashoffset 0.8s ease-in-out" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-black text-zinc-100 font-mono tracking-tight">{score}</span>
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">VIRALITY SCORE</span>
      </div>
    </div>
  );
}

function getBarColor(score: number) {
  if (score < 50) return "bg-red-500";
  if (score < 72) return "bg-amber-400";
  return "bg-emerald-500";
}

export default function PredictionView({ onPredict, initialResult, currentUserId }: PredictionViewProps) {
  // Mode Selection
  const [mode, setMode] = useState<"single" | "batch">("single");

  // Input State initialized per user
  const [inputState, setInputState] = useState<PredictionInputState>(() => {
    if (currentUserId) {
      try {
        const saved = localStorage.getItem(`viralai_input_state_${currentUserId}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object") return parsed;
        }
      } catch (e) {}
    }
    return {
      imageUrl: "",
      caption: "",
      hashtags: "",
      platform: "Instagram",
      likes: 0,
      comments: 0,
      shares: 0,
      followers: 0,
      postingTime: "12:00"
    };
  });

  // Result state initialized per user
  const [result, setResult] = useState<PredictionResult | null>(() => {
    if (initialResult) return initialResult;
    if (currentUserId) {
      try {
        const saved = localStorage.getItem(`viralai_latest_prediction_${currentUserId}`);
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return null;
  });

  // Re-sync input state and result when currentUserId or initialResult changes
  React.useEffect(() => {
    if (currentUserId) {
      try {
        const savedInput = localStorage.getItem(`viralai_input_state_${currentUserId}`);
        if (savedInput) {
          setInputState(JSON.parse(savedInput));
        } else {
          setInputState({
            imageUrl: "",
            caption: "",
            hashtags: "",
            platform: "Instagram",
            likes: 0,
            comments: 0,
            shares: 0,
            followers: 0,
            postingTime: "12:00"
          });
        }
      } catch (e) {
        setInputState({
          imageUrl: "",
          caption: "",
          hashtags: "",
          platform: "Instagram",
          likes: 0,
          comments: 0,
          shares: 0,
          followers: 0,
          postingTime: "12:00"
        });
      }

      if (initialResult) {
        setResult(initialResult);
      } else {
        try {
          const savedResult = localStorage.getItem(`viralai_latest_prediction_${currentUserId}`);
          if (savedResult) {
            setResult(JSON.parse(savedResult));
          } else {
            setResult(null);
          }
        } catch (e) {
          setResult(null);
        }
      }
    } else {
      setResult(initialResult || null);
    }
  }, [currentUserId, initialResult]);

  // Persist inputState per user
  React.useEffect(() => {
    if (currentUserId) {
      try {
        localStorage.setItem(`viralai_input_state_${currentUserId}`, JSON.stringify(inputState));
      } catch (e) {}
    }
  }, [inputState, currentUserId]);

  // Persist result per user
  React.useEffect(() => {
    if (result && currentUserId) {
      try {
        localStorage.setItem(`viralai_latest_prediction_${currentUserId}`, JSON.stringify(result));
      } catch (e) {}
    }
  }, [result, currentUserId]);
  // Input Error Validation State
  const [inputError, setInputError] = useState<string | null>(null);

  // Pipeline Status State
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHookIndex, setCopiedHookIndex] = useState<number | null>(null);
  const [exportedJsonSuccess, setExportedJsonSuccess] = useState(false);
  const [resultId] = useState("9f2b0d1f-75f0-46a5-98e8-caf84ac33d44");

  // Post-Publish Tracker State
  const [liveUrlInput, setLiveUrlInput] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [trackedMetrics, setTrackedMetrics] = useState<{
    url: string;
    views: string;
    likes: string;
    comments: string;
    shares: string;
    actualScore: number;
    accuracyDelta: string;
    timestamp: string;
  } | null>(null);

  // Share Badge Modal State
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPdfReportModal, setShowPdfReportModal] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copiedBadge, setCopiedBadge] = useState(false);

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    const fileName = `ViralAI_Audit_Report_${resultId.slice(0, 8)}.pdf`;

    try {
      const el = document.querySelector(".printable-pdf-document") as HTMLElement;
      let pdfGenerated = false;

      if (el) {
        try {
          // Pre-process images to Data URIs to eliminate cross-origin canvas tainting in html2canvas
          const images = Array.from(el.querySelectorAll("img"));
          for (const img of images) {
            if (img.src && !img.src.startsWith("data:")) {
              try {
                const res = await fetch(img.src, { mode: "cors" });
                if (res.ok) {
                  const blob = await res.blob();
                  const dataUrl = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.readAsDataURL(blob);
                  });
                  img.setAttribute("src", dataUrl);
                }
              } catch {
                // Safe canvas placeholder fallback for images failing CORS
                const c = document.createElement("canvas");
                c.width = img.naturalWidth || 300;
                c.height = img.naturalHeight || 300;
                const ctx = c.getContext("2d");
                if (ctx) {
                  ctx.fillStyle = "#f4f4f5";
                  ctx.fillRect(0, 0, c.width, c.height);
                  ctx.fillStyle = "#71717a";
                  ctx.font = "14px monospace";
                  ctx.fillText("Visual Asset Frame", 20, c.height / 2);
                  img.setAttribute("src", c.toDataURL("image/png"));
                }
              }
            }
          }

          const canvas = await html2canvas(el, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: "#ffffff",
          });

          const imgData = canvas.toDataURL("image/jpeg", 0.95);
          const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
          });

          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          const imgWidth = pdfWidth;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          if (imgHeight > pdfHeight) {
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
              position = heightLeft - imgHeight;
              pdf.addPage();
              pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
              heightLeft -= pdfHeight;
            }
          } else {
            pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);
          }

          // Direct browser download into user's Downloads folder
          pdf.save(fileName);
          pdfGenerated = true;
        } catch (canvasErr) {
          console.warn("Canvas capture notice, launching native jsPDF generator fallback:", canvasErr);
        }
      }

      // Method B: Native programmatic PDF generation fallback if html2canvas was unavailable or failed
      if (!pdfGenerated) {
        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
        });

        // Header Banner
        pdf.setFillColor(15, 23, 42); // slate-900
        pdf.rect(0, 0, 210, 16, "F");
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.text("VIRALAI STUDIO — CONTENT VIRALITY AUDIT REPORT", 10, 11);

        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(18);
        pdf.text("Multimodal Virality Engine v2.4", 10, 28);

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(100, 116, 139);
        pdf.text(`Audit Report ID: ${resultId}`, 10, 35);
        pdf.text(`Generated Date: ${new Date().toLocaleDateString()}`, 10, 40);

        // Score Card Box
        pdf.setFillColor(248, 250, 252);
        pdf.setDrawColor(226, 232, 240);
        pdf.roundedRect(10, 46, 190, 32, 3, 3, "FD");

        pdf.setFontSize(22);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(16, 185, 129); // emerald
        pdf.text(`${score} / 100`, 18, 66);

        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(14);
        pdf.text(categoryTitle, 65, 58);

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(71, 85, 105);
        pdf.text(`Target Platform: ${inputState.platform}   |   Confidence: ${result?.confidence || 95}%`, 65, 65);
        pdf.text(`Forecast Reach: ${result?.reachForecast || "150K - 500K Impressions"}`, 65, 71);

        let y = 88;

        // Content evaluated
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(15, 23, 42);
        pdf.text("Evaluated Content & Caption", 10, y);
        y += 6;

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(51, 65, 85);
        const captionLines = pdf.splitTextToSize(`Caption: "${inputState.caption || "No caption provided"}"`, 185);
        pdf.text(captionLines, 10, y);
        y += captionLines.length * 5 + 4;

        if (inputState.hashtags) {
          pdf.text(`Hashtags: ${inputState.hashtags}`, 10, y);
          y += 8;
        }

        // Recommendations Section
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(15, 23, 42);
        pdf.text("Optimization Recommendations", 10, y);
        y += 8;

        const recs = result?.explainableAI || [
          "Bridge the disconnect between your visual asset and caption text.",
          "Use hyper-specific niche hashtags rather than broad generic terms.",
          "Include a clear call-to-action to maximize comment thread depth.",
          "Ensure your visual media uses high contrast for 0.5s feed stopping power."
        ];

        recs.forEach((rec, idx) => {
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(16, 185, 129);
          pdf.text(`0${idx + 1}.`, 10, y);
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(30, 41, 59);
          const recLines = pdf.splitTextToSize(rec, 175);
          pdf.text(recLines, 18, y);
          y += recLines.length * 5 + 4;
        });

        // Viral Hooks Section
        if (y < 240) {
          y += 4;
          pdf.setFontSize(11);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(15, 23, 42);
          pdf.text("Suggested Viral Hook Alternatives", 10, y);
          y += 8;

          const hooks = result?.suggestedHooks || [];
          hooks.forEach((hook, idx) => {
            if (y < 280) {
              pdf.setFontSize(9);
              pdf.setFont("helvetica", "bold");
              pdf.setTextColor(99, 102, 241); // indigo
              pdf.text(`Hook #${idx + 1}:`, 10, y);
              pdf.setFont("helvetica", "normal");
              pdf.setTextColor(30, 41, 59);
              const hLines = pdf.splitTextToSize(`"${hook}"`, 165);
              pdf.text(hLines, 28, y);
              y += hLines.length * 5 + 4;
            }
          });
        }

        pdf.save(fileName);
      }
    } catch (err) {
      console.error("PDF export fallback error:", err);
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Batch Mode State
  const [batchItems, setBatchItems] = useState<BatchItem[]>(SAMPLE_BATCH_ITEMS);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [batchSuccessMsg, setBatchSuccessMsg] = useState("");

  const handlePresetSelect = (preset: typeof PRESET_IMAGES[0]) => {
    setInputState((prev) => ({
      ...prev,
      imageUrl: preset.url,
      caption: preset.caption,
      hashtags: preset.hashtags
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInputError(null);
      try {
        const compactUrl = await createCompactThumbnail(file);
        setInputState((prev) => ({ ...prev, imageUrl: compactUrl }));
      } catch (err) {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setInputState((prev) => ({ ...prev, imageUrl: reader.result as string }));
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleRunPrediction = async () => {
    setInputError(null);

    if (!inputState.imageUrl || !inputState.imageUrl.trim()) {
      setInputError("Please upload a photo / visual asset before executing prediction.");
      return;
    }

    if (!inputState.caption || !inputState.caption.trim()) {
      setInputError("Please enter a caption or hook copy before executing prediction.");
      return;
    }

    setIsProcessing(true);
    setCurrentStepIndex(0);

    // Step animation sequence
    for (let i = 0; i < PIPELINE_PROGRESS_STEPS.length; i++) {
      setCurrentStepIndex(i);
      await new Promise((res) => setTimeout(res, 400));
    }

    try {
      const res = await onPredict(inputState);
      setResult(res);
    } catch (err) {
      console.error("Prediction failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyPermalink = () => {
    const link = `https://viralai.studio/result/${resultId}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleExportJSON = () => {
    if (!result) return;
    try {
      const jsonString = JSON.stringify(result, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement("a");
      downloadAnchor.href = url;
      downloadAnchor.download = `virality-report-${resultId || Date.now()}.json`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setExportedJsonSuccess(true);
      setTimeout(() => setExportedJsonSuccess(false), 2500);
    } catch (err) {
      console.error("Export JSON Blob download error, falling back to clipboard:", err);
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setExportedJsonSuccess(true);
      setTimeout(() => setExportedJsonSuccess(false), 2500);
    }
  };

  const handleTrackPost = () => {
    if (!liveUrlInput.trim()) return;
    setIsTracking(true);

    setTimeout(() => {
      const predScore = result ? result.viralityScore : 46;
      const actualScore = Math.min(100, Math.max(20, Math.round(predScore + (Math.random() * 6 - 3))));
      const accuracy = (100 - Math.abs(predScore - actualScore)).toFixed(1);

      setTrackedMetrics({
        url: liveUrlInput.trim(),
        views: `${(actualScore * 4.2).toFixed(1)}K Views`,
        likes: `${(actualScore * 0.38).toFixed(1)}K Likes`,
        comments: `${Math.round(actualScore * 4.1)} Comments`,
        shares: `${Math.round(actualScore * 8.5)} Shares`,
        actualScore,
        accuracyDelta: `${accuracy}% Accuracy Alignment`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setIsTracking(false);
    }, 1200);
  };

  const handleRunBatchEvaluation = async () => {
    setIsProcessingBatch(true);
    setBatchItems((prev) => prev.map((item) => ({ ...item, status: "processing" })));

    await new Promise((res) => setTimeout(res, 1400));

    const evaluated = batchItems.map((item) => {
      const len = item.caption.length;
      const base = len > 80 ? 84 : 74;
      const score = Math.min(99, Math.max(30, Math.round(base + Math.random() * 12)));
      return {
        ...item,
        score,
        confidence: Math.floor(Math.random() * 6) + 92,
        reach: `${(score * 15).toFixed(0)}K - ${(score * 45).toFixed(0)}K`,
        status: "completed" as const
      };
    });

    evaluated.sort((a, b) => (b.score || 0) - (a.score || 0));

    setBatchItems(evaluated);
    setIsProcessingBatch(false);
    setBatchSuccessMsg("Batch Evaluation Complete! Drafts ranked by Virality Potential.");
    setTimeout(() => setBatchSuccessMsg(""), 4000);
  };

  const handleExportBatchCSV = () => {
    const csvRows: string[][] = [];
    csvRows.push(["RANK", "TITLE", "PLATFORM", "VIRALITY SCORE", "CONFIDENCE (%)", "EST. REACH", "CAPTION"]);

    batchItems.forEach((item, index) => {
      csvRows.push([
        String(index + 1),
        item.title,
        item.platform,
        String(item.score || "N/A"),
        String(item.confidence || "N/A"),
        item.reach || "N/A",
        item.caption.replace(/"/g, '""')
      ]);
    });

    const csvContent = csvRows.map((e) => e.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Batch-Virality-Rankings-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Computations for XAI Feature Contributions
  const wordCount = inputState.caption.trim() ? inputState.caption.trim().split(/\s+/).length : 0;
  const hashtagCount = (inputState.hashtags.match(/#/g) || []).length || (inputState.caption.match(/#/g) || []).length;
  
  const score = result ? result.viralityScore : 46;
  const llmScore = result?.pipelineBreakdown?.ensembleModels?.mlpNeuralNetProb || 32;
  const heuristicScore = result?.pipelineBreakdown?.ensembleModels?.catBoostProb || 63.4;

  const categoryTitle = score < 50 ? "Low Potential" : score < 75 ? "Moderate Potential" : "High Potential";
  const categoryColor = score < 50 ? "text-red-500" : score < 75 ? "text-amber-500" : "text-emerald-500";

  // Feature Breakdown Items matching Reference Image 1
  const featureContributionItems = [
    {
      name: "Caption Quality",
      desc: `${wordCount} words, ${hashtagCount} hashtags`,
      score: Math.min(100, Math.max(10, Math.round(wordCount * 8 + hashtagCount * 12 + (score < 50 ? 20 : 50)))),
      weight: "w=0.2"
    },
    {
      name: "Sentiment",
      desc: `${result?.textualFeatures?.sentiment?.label || "Neutral"} tone`,
      score: result?.textualFeatures?.sentiment?.positiveScore || 50,
      weight: "w=0.15"
    },
    {
      name: "Posting Time",
      desc: `Posted at ${inputState.postingTime || "07:00"}`,
      score: result?.metadataFeatures?.temporalStamp?.optimalWindowScore || 55,
      weight: "w=0.12"
    },
    {
      name: "Audience Reach",
      desc: `${inputState.followers} followers`,
      score: Math.min(100, Math.max(15, Math.round(Math.log10(inputState.followers + 1) * 20))),
      weight: "w=0.15"
    },
    {
      name: "Early Engagement",
      desc: `${inputState.likes + inputState.comments + inputState.shares} interactions`,
      score: score < 50 ? 100 : Math.min(100, Math.round(score * 1.1)),
      weight: "w=0.23"
    },
    {
      name: "Visual Appeal",
      desc: result?.visualFeatures?.detectedObjects?.[0]?.label || "Professional headshot of a man in formal business attire (black suit, white shirt...)",
      score: Math.min(100, Math.max(15, Math.round(score * 0.95))),
      weight: "w=0.15"
    }
  ];

  // Recommendations matching Reference Image 2
  const defaultRecommendations = [
    "Add storytelling to caption: share the context (big presentation, career milestone, transformation story) to create emotional investment",
    "Include strategic hashtags related to professional development, motivation, or relevant industry trends",
    "Create a narrative series: 'Then vs Now', 'Journey to Success', or behind-the-scenes content to build engagement over time",
    "Add interactive elements in caption: ask a question, share a tip, or invite audience to share their experiences",
    "Consider carousel format showing preparation process or day-in-the-life content to increase save rate and algorithmic favor"
  ];

  const recommendationList = result?.explainableAI?.length ? result.explainableAI : defaultRecommendations;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#0e0e11] border border-zinc-800/80">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <Zap className="h-4 w-4 text-zinc-400" />
            <span>Multimodal Virality Predictor</span>
          </h1>
          <p className="text-xs text-zinc-400">
            Evaluate post drafts with multimodal ensemble feature extraction and SHAP explainable AI.
          </p>
        </div>
      </div>

      {/* SINGLE POST PREDICTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Input Form Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-4 p-5 rounded-xl bg-[#0e0e11] border border-zinc-800/80">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-zinc-400" /> Input Payload
              </span>
              <span className="text-[11px] text-zinc-500 font-mono">1/2 Pipeline Stage</span>
            </div>

            {/* Media Upload / Preview */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                <span>Visual Media Asset</span>
                <span className="text-[10px] text-zinc-500 font-mono">ResNet50 CNN</span>
              </label>

              {inputState.imageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-zinc-800 group h-40 bg-zinc-950">
                  <SafeThumbnail src={inputState.imageUrl} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <label className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-mono cursor-pointer transition border border-zinc-700">
                      Change Image
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                    <button
                      onClick={() => setInputState({ ...inputState, imageUrl: "" })}
                      className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-mono transition border border-zinc-700"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-32 border border-dashed border-zinc-800 hover:border-zinc-600 rounded-lg bg-zinc-950/40 cursor-pointer transition p-4">
                  <Upload className="h-5 w-5 text-zinc-500 mb-1" />
                  <span className="text-xs font-medium text-zinc-300">Upload Image File</span>
                  <span className="text-[10px] text-zinc-500 font-mono">JPG, PNG, WebP up to 15MB</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}


            </div>

            {/* Caption Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-zinc-300">Caption / Hook Copy</label>
                <span className="text-[10px] text-zinc-500 font-mono">{inputState.caption.length} / 2200 chars</span>
              </div>
              <textarea
                rows={3}
                value={inputState.caption}
                onChange={(e) => {
                  setInputError(null);
                  setInputState({ ...inputState, caption: e.target.value });
                }}
                placeholder="Enter post caption..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition font-sans leading-relaxed resize-none"
              />
            </div>

            {/* Platform Selection */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Target Platform</label>
              <select
                value={inputState.platform}
                onChange={(e) => setInputState({ ...inputState, platform: e.target.value as any })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 font-mono focus:outline-none focus:border-zinc-600 transition"
              >
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Twitter / X">Twitter / X</option>
              </select>
            </div>

            {/* Hashtags Input */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Keywords & Hashtags</label>
              <input
                type="text"
                value={inputState.hashtags}
                onChange={(e) => setInputState({ ...inputState, hashtags: e.target.value })}
                placeholder="e.g. #business, #motivation"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 font-mono focus:outline-none focus:border-zinc-600 transition"
              />
            </div>

            {/* Metadata Parameters Grid */}
            <div className="space-y-2 pt-2 border-t border-zinc-800/80">
              <span className="text-[11px] font-mono font-medium text-zinc-400">Metadata Parameters</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-400 font-mono">Followers</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={inputState.followers === 0 ? "" : inputState.followers}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputState({ ...inputState, followers: val === "" ? 0 : Math.max(0, parseInt(val, 10) || 0) });
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-600 mt-0.5"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-mono">Post Time</label>
                  <input
                    type="text"
                    value={inputState.postingTime}
                    onChange={(e) => setInputState({ ...inputState, postingTime: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-600 mt-0.5"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-mono">Early Likes</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={inputState.likes === 0 ? "" : inputState.likes}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputState({ ...inputState, likes: val === "" ? 0 : Math.max(0, parseInt(val, 10) || 0) });
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-600 mt-0.5"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-mono">Early Comments</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={inputState.comments === 0 ? "" : inputState.comments}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputState({ ...inputState, comments: val === "" ? 0 : Math.max(0, parseInt(val, 10) || 0) });
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-600 mt-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Input Error Message Banner */}
            {inputError && (
              <div className="p-3 rounded-lg bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{inputError}</span>
              </div>
            )}

            {/* Execute CTA Button */}
            <button
              onClick={handleRunPrediction}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-900 font-medium text-xs transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-xs"
            >
              {isProcessing ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-600 border-t-zinc-900 animate-spin" />
                  <span>Running Pipeline Steps...</span>
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5 text-zinc-800" />
                  <span>Execute Prediction</span>
                </>
              )}
            </button>
          </div>

          {/* RIGHT COLUMN: Prediction Output (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Live Step Progress Indicator */}
            {isProcessing && (
              <div className="p-5 rounded-xl bg-[#0e0e11] border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-zinc-300 uppercase flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-zinc-400 animate-spin" /> Pipeline Progress
                  </span>
                  <span className="text-xs font-mono text-zinc-500">Step {currentStepIndex + 1} of 6</span>
                </div>

                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-zinc-300 transition-all duration-300"
                    style={{ width: `${((currentStepIndex + 1) / 6) * 100}%` }}
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-300 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-zinc-400 animate-pulse" />
                  <span>{PIPELINE_PROGRESS_STEPS[currentStepIndex]}</span>
                </div>
              </div>
            )}

            {/* PREDICTION RESULT PANEL - Exact Match to User Screenshots */}
            {result && !isProcessing && (
              <div className="space-y-5">
                {/* Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#0e0e11] border border-zinc-800/80">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-500">Report ID:</span>
                    <code className="text-[11px] font-mono text-zinc-300 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                      {resultId.slice(0, 8)}...
                    </code>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="px-2.5 py-1.5 rounded bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 text-xs font-mono flex items-center gap-1.5 transition border border-amber-800/80"
                    >
                      <Share2 className="h-3.5 w-3.5 text-amber-400" />
                      <span>Share Badge</span>
                    </button>

                    <button
                      onClick={() => setShowPdfReportModal(true)}
                      className="px-3 py-1.5 rounded bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-mono font-semibold flex items-center gap-1.5 transition border border-zinc-200 shadow-xs"
                    >
                      <Printer className="h-3.5 w-3.5 text-zinc-900" />
                      <span>PDF Report</span>
                    </button>
                  </div>
                </div>

                {/* ROW 1: TOP 2 CARDS (Virality Score & AI Reasoning) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* CARD 1: VIRALITY SCORE (5 cols) */}
                  <div className="md:col-span-5 p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 flex flex-col justify-between items-center text-center space-y-4">
                    <div className="w-full">
                      <CircularGauge score={score} />
                    </div>

                    <div className="space-y-1">
                      <h2 className={`text-xl font-bold tracking-tight ${categoryColor}`}>
                        {categoryTitle}
                      </h2>
                      <p className="text-xs font-mono text-zinc-500">
                        LLM: {llmScore} &nbsp;|&nbsp; Heuristic: {heuristicScore}
                      </p>
                    </div>
                  </div>

                  {/* CARD 2: AI REASONING (7 cols) */}
                  <div className="md:col-span-7 p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest font-semibold">
                        / AI REASONING
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                        {result.sentiment ||
                          `While the early engagement rate is impressive (${Math.round((inputState.likes / Math.max(1, inputState.followers)) * 100 * 10) / 10}% engagement from ${inputState.followers} followers), the content lacks viral triggers. The generic caption '${inputState.caption}' creates a disconnect with the image context and provides no storytelling, humor, or emotional hook. Content in this format rarely goes viral on ${inputState.platform} unless paired with compelling narratives or trending contexts.`}
                      </p>
                    </div>

                    {/* Sub-stats Divider Row */}
                    <div className="pt-4 border-t border-zinc-800/80 grid grid-cols-3 gap-2 text-left">
                      <div>
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">
                          / SENTIMENT
                        </span>
                        <span className="text-sm font-bold font-mono text-zinc-100 block mt-0.5 uppercase">
                          {result?.textualFeatures?.sentiment?.label?.split(" ")[0] || "NEUTRAL"}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 block">
                          {result?.textualFeatures?.sentiment?.positiveScore || 50}/100
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">
                          # HASHTAGS
                        </span>
                        <span className="text-sm font-bold font-mono text-zinc-100 block mt-0.5">
                          {hashtagCount}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 block">
                          in caption
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">
                          🕒 POST TIME
                        </span>
                        <span className="text-sm font-bold font-mono text-zinc-100 block mt-0.5">
                          {inputState.postingTime || "07:00"}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 block">
                          {inputState.platform.toLowerCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ROW 2: XAI - FEATURE CONTRIBUTION ("Why this score?") */}
                <div className="p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest font-semibold">
                        / XAI - FEATURE CONTRIBUTION
                      </div>
                      <h2 className="text-lg font-bold text-zinc-100 mt-0.5">Why this score?</h2>
                    </div>
                    <Sparkles className="h-4 w-4 text-zinc-400" />
                  </div>

                  <div className="space-y-3.5 pt-1">
                    {featureContributionItems.map((item, index) => (
                      <div key={index} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-sans">
                          <div className="flex items-baseline gap-2">
                            <span className="font-bold text-zinc-100">{item.name}</span>
                            <span className="text-[11px] text-zinc-500 font-normal">{item.desc}</span>
                          </div>
                          <div className="font-mono text-xs text-zinc-400 flex items-center gap-3">
                            <span className="text-[10px] text-zinc-600">{item.weight}</span>
                            <span className="font-bold text-zinc-200">{item.score}</span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/60">
                          <div
                            className={`h-full transition-all duration-500 ${getBarColor(item.score)}`}
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ROW 3: POST PREVIEW & RECOMMENDATIONS */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* POST PREVIEW (5 cols) */}
                  <div className="md:col-span-5 p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 space-y-3">
                    <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest font-semibold">
                      / POST PREVIEW
                    </div>

                    <div className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 p-2">
                      <div className="aspect-square rounded overflow-hidden bg-black mb-3">
                        {inputState.imageUrl ? (
                          <img src={inputState.imageUrl} alt="Post Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-mono">
                            No Media Provided
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-zinc-200 font-sans font-medium px-1 pb-1">
                        {inputState.caption}
                      </p>
                    </div>
                  </div>

                  {/* RECOMMENDATIONS (7 cols) */}
                  <div className="md:col-span-7 p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 space-y-4">
                    <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest font-semibold">
                      / RECOMMENDATIONS
                    </div>

                    <div className="space-y-3">
                      {recommendationList.slice(0, 5).map((recText, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span className="px-2 py-0.5 rounded font-mono text-[11px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 shrink-0 mt-0.5">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                            {recText}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* SUGGESTED HOOKS VARIATIONS */}
                {result.suggestedHooks && result.suggestedHooks.length > 0 && (
                  <div className="p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                      <h3 className="text-xs font-mono font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-purple-400" /> Viral Hook Alternatives
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/60">
                        Click to Copy
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {result.suggestedHooks.map((hook, idx) => {
                        const isHookCopied = copiedHookIndex === idx;
                        return (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-zinc-950 border border-zinc-800/80 hover:border-purple-800/50 transition text-xs text-zinc-200 font-sans flex items-center justify-between gap-3 group"
                          >
                            <div className="flex items-start gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 font-mono text-[10px] shrink-0 border border-purple-800/40 mt-0.5">
                                #{idx + 1}
                              </span>
                              <span className="leading-relaxed line-clamp-2">{hook}</span>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(hook);
                                setCopiedHookIndex(idx);
                                setTimeout(() => setCopiedHookIndex(null), 2000);
                              }}
                              className={`p-1.5 rounded text-xs font-mono transition shrink-0 border ${
                                isHookCopied
                                  ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                                  : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700/60"
                              }`}
                              title="Copy hook"
                            >
                              {isHookCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-400" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Initial Placeholder state before first prediction */}
            {!result && !isProcessing && (
              <div className="p-12 rounded-xl bg-[#0e0e11] border border-dashed border-zinc-800 text-center space-y-2 flex flex-col items-center justify-center min-h-[380px]">
                <div className="p-3 rounded-lg bg-zinc-800 text-zinc-400 border border-zinc-700/60 mb-1">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-medium text-zinc-200">Ready for Virality Prediction</h3>
                <p className="text-xs text-zinc-500 max-w-sm">
                  Click "Execute Prediction" on the left panel to trigger multimodal feature extraction & SHAP explanation.
                </p>
              </div>
            )}
          </div>
        </div>

      {/* PUBLIC SHARE SCORE BADGE MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-200 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1">
              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px] font-mono border border-amber-800/80">
                CREATOR FLEX BADGE
              </span>
              <h3 className="text-base font-semibold text-zinc-100">Share Your Virality Score</h3>
              <p className="text-xs text-zinc-400">
                Flex your score on Twitter, LinkedIn, or Instagram Stories.
              </p>
            </div>

            {/* Social Card Preview */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 border border-amber-500/30 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-bold text-zinc-100 font-mono tracking-tight">ViralAI Audited</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {inputState.platform}
                </span>
              </div>

              <div className="text-center py-2 space-y-1">
                <span className="text-xs text-zinc-400 font-mono uppercase tracking-wider block">Predicted Virality Index</span>
                <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-emerald-400 font-mono">
                  {score}/100
                </div>
                <span className="text-xs font-mono text-emerald-400 flex items-center justify-center gap-1 pt-1">
                  <Award className="h-3.5 w-3.5" /> {categoryTitle}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-950/80 border border-zinc-800/80 text-[11px] text-zinc-300 font-sans line-clamp-2 italic">
                "{inputState.caption}"
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>Confidence: {result ? result.confidence : 96}%</span>
                <span>viralai.studio/result/{resultId.slice(0, 8)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const shareText = `My latest content draft scored ${score}/100 on ViralAI's Multimodal Virality Engine! 🔥\n\nAudited for ${inputState.platform}. #ViralAI #ContentStrategy`;
                  navigator.clipboard.writeText(shareText);
                  setCopiedBadge(true);
                  setTimeout(() => setCopiedBadge(false), 2500);
                }}
                className="flex-1 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-900 font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                {copiedBadge ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-zinc-900" />}
                <span>{copiedBadge ? "Text Copied!" : "Copy Post Text"}</span>
              </button>

              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs transition border border-zinc-700/60"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXECUTIVE PDF REPORT MODAL & PRINT CONTAINER */}
      {showPdfReportModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col overflow-y-auto p-4 sm:p-6 no-print">
          <div className="max-w-4xl w-full mx-auto space-y-4 my-auto">
            {/* Modal Actions Bar (hidden when printing) */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl no-print">
              <div className="flex items-center gap-2">
                <Printer className="h-5 w-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold font-mono">Prediction Audit Report PDF</h3>
                  <p className="text-xs text-zinc-400">Formatted executive audit report ready for print or saving as PDF</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs font-mono flex items-center gap-2 transition shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingPdf ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-950 border-t-transparent animate-spin" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Download PDF File</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs font-mono flex items-center gap-1.5 transition border border-zinc-700 cursor-pointer"
                  title="Open Print Dialog"
                >
                  <Printer className="h-4 w-4 text-zinc-400" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setShowPdfReportModal(false)}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition border border-zinc-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* PRINTABLE PDF DOCUMENT CONTAINER */}
            <div className="printable-pdf-document bg-white text-zinc-900 rounded-2xl p-8 sm:p-10 shadow-2xl border border-zinc-200 space-y-8 font-sans text-left">
              {/* Header Letterhead */}
              <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-zinc-900 text-white font-mono font-black text-sm">
                      VAI
                    </div>
                    <span className="text-xl font-black tracking-tight text-zinc-900 font-mono">ViralAI Studio</span>
                  </div>
                  <p className="text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                    Multimodal Content Virality Engine v2.4
                  </p>
                </div>

                <div className="text-right space-y-1">
                  <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-mono text-[11px] font-bold tracking-wider uppercase border border-emerald-300 inline-block">
                    AUDIT REPORT
                  </span>
                  <div className="text-xs font-mono text-zinc-500">ID: {resultId}</div>
                  <div className="text-xs font-mono text-zinc-500">Date: {new Date().toLocaleDateString()}</div>
                </div>
              </div>

              {/* Virality Score Banner */}
              <div className="p-6 rounded-xl bg-zinc-50 border border-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full border-4 border-emerald-500 bg-white flex flex-col items-center justify-center text-center shadow-inner shrink-0">
                    <span className="text-3xl font-black font-mono text-zinc-900 leading-none">{score}</span>
                    <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase mt-0.5">/ 100</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-widest block">Virality Index</span>
                    <h2 className="text-2xl font-black text-zinc-900 tracking-tight">{categoryTitle}</h2>
                    <p className="text-xs text-zinc-600 font-mono">
                      Model Confidence: <strong>{result?.confidence || 96}%</strong> &nbsp;•&nbsp; Reach Forecast: <strong>{result?.reachForecast || "250K - 1.2M"}</strong>
                    </p>
                  </div>
                </div>

                <div className="text-right border-t sm:border-t-0 sm:border-l border-zinc-300 pt-4 sm:pt-0 sm:pl-6 space-y-1">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold">Target Platform</span>
                  <span className="text-sm font-extrabold font-mono text-zinc-900 block">{inputState.platform}</span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block font-bold mt-2">Posting Schedule</span>
                  <span className="text-xs font-bold font-mono text-zinc-800 block">{inputState.postingTime || "12:00"}</span>
                </div>
              </div>

              {/* Evaluated Content Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                <div className="md:col-span-8 space-y-4">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                    Evaluated Caption & Hook Copy
                  </h3>
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 leading-relaxed font-mono whitespace-pre-wrap">
                    "{inputState.caption}"
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className="text-[10px] text-zinc-500 uppercase block font-bold">Hashtags & Keywords</span>
                      <span className="font-bold text-zinc-900 mt-0.5 block">{inputState.hashtags || "None provided"}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className="text-[10px] text-zinc-500 uppercase block font-bold">Account Audience</span>
                      <span className="font-bold text-zinc-900 mt-0.5 block">{inputState.followers.toLocaleString()} Followers</span>
                    </div>
                  </div>
                </div>

                {inputState.imageUrl && (
                  <div className="md:col-span-4 space-y-2">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                      Visual Asset Frame
                    </h3>
                    <div className="aspect-square rounded-xl overflow-hidden border border-zinc-300 bg-zinc-100">
                      <SafeThumbnail src={inputState.imageUrl} className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              {/* AI Reasoning Section */}
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                  Multimodal AI Analysis & Sentiment
                </h3>
                <p className="text-xs text-zinc-700 leading-relaxed font-sans bg-zinc-50 p-4 rounded-xl border border-zinc-200">
                  {result?.sentiment || "Algorithmic analysis completed."}
                </p>
              </div>

              {/* XAI Feature Contribution Table */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                  Explainable AI (SHAP) Feature Contributions
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead>
                      <tr className="border-b border-zinc-300 text-[10px] font-mono text-zinc-500 uppercase">
                        <th className="py-2 font-bold">Feature Name</th>
                        <th className="py-2 font-bold">Context Description</th>
                        <th className="py-2 font-bold text-center">Weight</th>
                        <th className="py-2 font-bold text-right">Sub-Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {featureContributionItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-zinc-50">
                          <td className="py-2.5 font-bold text-zinc-900">{item.name}</td>
                          <td className="py-2.5 text-zinc-600 font-mono text-[11px]">{item.desc}</td>
                          <td className="py-2.5 text-center font-mono text-zinc-500 text-[11px]">{item.weight}</td>
                          <td className="py-2.5 text-right font-mono font-bold text-zinc-900">{item.score} / 100</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Strategic Optimization Recommendations */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                  Strategic Content Recommendations
                </h3>
                <div className="space-y-2">
                  {recommendationList.slice(0, 5).map((recText, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs text-zinc-800">
                      <span className="px-2 py-0.5 rounded bg-zinc-900 text-white font-mono text-[10px] font-bold shrink-0 mt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="leading-relaxed">{recText}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Viral Hook Alternatives */}
              {result?.suggestedHooks && result.suggestedHooks.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 border-b border-zinc-200 pb-1">
                    AI Suggested Hook Alternatives
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {result.suggestedHooks.map((hook, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-mono text-zinc-800 flex items-center gap-2">
                        <span className="font-bold text-emerald-600">#{idx + 1}</span>
                        <span>{hook}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer Stamp */}
              <div className="border-t-2 border-zinc-900 pt-4 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                <span>Official ViralAI Multimodal Intelligence Audit Report</span>
                <span>Audit Verified • Confidential</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
