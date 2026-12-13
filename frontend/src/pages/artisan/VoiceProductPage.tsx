import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router";
import { AccountMenu } from "../../components/AccountMenu";
import { BottomNavigation } from "../../components/BottomNavigation";
import { MaterialIcon } from "../../components/MaterialIcon";
import { ProductImageEnhancer } from "../../components/ProductImageEnhancer";
import { PriceEstimatePanel } from "../../components/artisan/PriceEstimatePanel";
import { TranscriptionEditor } from "../../components/voice/TranscriptionEditor";
import { VoiceRecorder, type VoiceProviderMode } from "../../components/voice/VoiceRecorder";
import { getApiErrorMessage } from "../../context/AuthContext";
import { StitchScreen } from "../../layouts/StitchScreen";
import {
  createProduct,
  generateProductDescription,
  getProductCategories,
  publishProduct,
  transcribeVoiceProduct,
  updateProduct,
  type GeneratedProductDescription,
  type ProductCategory,
  type ProductRecord,
  type ProductWritePayload,
} from "../../services/voiceListingService";
import { uploadProductImage } from "../../services/productImageService";
import { configureAuction, configureBookingOffer } from "../../services/commerceService";
import craftbridgeLogo from "../../assets/craftbridge-logo.jpeg";
import lakshmiPotter from "../../assets/lakshmi-potter.jpeg";
import {
  browserSpeechErrorMessage,
  createBrowserSpeechRecognition,
  isBrowserSpeechSupported,
  type BrowserSpeechRecognitionLike,
} from "../../services/browserSpeechRecognition";

type RecordingPhase = "idle" | "requesting" | "recording" | "ready";
type ProcessPhase = "idle" | "loading" | "ready" | "error";
type ListingDraft = Omit<GeneratedProductDescription, "success">;
type ProductPurchaseMode = "normal" | "auction" | "booking";

function isUsableCategorySuggestion(suggestion: string): boolean {
  const normalized = suggestion.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return Boolean(normalized) && normalized !== "uncategorized" && normalized !== "unknown";
}

function categoryMatch(suggestion: string, categories: ProductCategory[]): ProductCategory | undefined {
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const desired = normalize(suggestion);
  if (!isUsableCategorySuggestion(suggestion)) return undefined;
  return categories.find((category) => normalize(category.name) === desired || normalize(category.slug) === desired)
    || categories.find((category) => normalize(category.name).includes(desired) || desired.includes(normalize(category.name)));
}

function getErrorCode(error: unknown): string {
  if (typeof error !== "object" || error === null || !("response" in error)) return "";
  const response = (error as { response?: { data?: { error_code?: unknown; code?: unknown } } }).response;
  if (typeof response?.data?.error_code === "string") return response.data.error_code;
  return typeof response?.data?.code === "string" ? response.data.code : "";
}

export default function VoiceProductPage() {
  const [voiceMode, setVoiceMode] = useState<VoiceProviderMode>("groq");
  const [browserLanguage, setBrowserLanguage] = useState("en-IN");
  const [browserSupported, setBrowserSupported] = useState(() => isBrowserSpeechSupported());
  const [groqUnavailable, setGroqUnavailable] = useState(false);
  const [browserStatusMessage, setBrowserStatusMessage] = useState("");
  const [recordingPhase, setRecordingPhase] = useState<RecordingPhase>("idle");
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioAsset, setAudioAsset] = useState<Blob | null>(null);
  const [audioName, setAudioName] = useState("");
  const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
  const [productPhoto, setProductPhoto] = useState<File | null>(null);
  const [productPhotoPreviewUrl, setProductPhotoPreviewUrl] = useState("");
  const [transcriptionPhase, setTranscriptionPhase] = useState<ProcessPhase>("idle");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [originalTranscription, setOriginalTranscription] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [translated, setTranslated] = useState(false);
  const [englishManuallyEdited, setEnglishManuallyEdited] = useState(false);
  const [transcriptionProvider, setTranscriptionProvider] = useState<"groq" | "browser" | null>(null);
  const [translationError, setTranslationError] = useState("");
  const [translationPhase, setTranslationPhase] = useState<ProcessPhase>("idle");
  const [englishTranscription, setEnglishTranscription] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [listingPhase, setListingPhase] = useState<ProcessPhase>("idle");
  const [listing, setListing] = useState<ListingDraft | null>(null);
  const [descriptionManuallyEdited, setDescriptionManuallyEdited] = useState(false);
  const [showRegenerateConfirmation, setShowRegenerateConfirmation] = useState(false);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categorySelectionTouched, setCategorySelectionTouched] = useState(false);
  const [price, setPrice] = useState("");
  const [purchaseMode, setPurchaseMode] = useState<ProductPurchaseMode>("normal");
  const [auctionStartingPrice, setAuctionStartingPrice] = useState("");
  const [auctionIncrement, setAuctionIncrement] = useState("5.00");
  const [auctionEndsAt, setAuctionEndsAt] = useState("");
  const [bookingPrice, setBookingPrice] = useState("");
  const [bookingCapacity, setBookingCapacity] = useState("");
  const [bookingTerms, setBookingTerms] = useState("");
  const [savedProduct, setSavedProduct] = useState<ProductRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const photoFileInputRef = useRef<HTMLInputElement>(null);
  const photoCameraInputRef = useRef<HTMLInputElement>(null);
  const uploadedPhotoRef = useRef<{ productId: number; file: File } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingStartedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const browserRecognitionRef = useRef<BrowserSpeechRecognitionLike | null>(null);
  const browserTranscriptRef = useRef("");
  const browserRecognitionErrorRef = useRef("");

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoryError("");
    try {
      const items = await getProductCategories();
      setCategories(items);
    } catch (error: unknown) {
      setCategoryError(getApiErrorMessage(error));
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => { void loadCategories(); }, [loadCategories]);

  // The listing draft can finish before the catalog request. Match again when
  // categories arrive, while preserving an artisan's explicit category choice.
  useEffect(() => {
    if (!listing || !categories.length || categorySelectionTouched || categoryId) return;
    const matched = categoryMatch(listing.category, categories);
    if (matched) setCategoryId(String(matched.id));
  }, [categories, categoryId, categorySelectionTouched, listing]);

  useEffect(() => {
    if (!audioAsset) {
      setAudioPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(audioAsset);
    setAudioPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [audioAsset]);

  useEffect(() => {
    if (!productPhoto) {
      setProductPhotoPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(productPhoto);
    setProductPhotoPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [productPhoto]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    const browserRecognition = browserRecognitionRef.current;
    if (browserRecognition) {
      browserRecognition.onend = null;
      browserRecognition.onerror = null;
      browserRecognition.abort();
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetListingPipeline = () => {
    setTranscriptionPhase("idle");
    setUploadProgress(null);
    setOriginalTranscription("");
    setDetectedLanguage(null);
    setTranslated(false);
    setEnglishManuallyEdited(false);
    setTranscriptionProvider(null);
    setTranslationError("");
    setTranslationPhase("idle");
    setEnglishTranscription("");
    setListingPhase("idle");
    setListing(null);
    setDescriptionManuallyEdited(false);
    setShowRegenerateConfirmation(false);
    setCategoryId("");
    setPrice("");
    setSavedProduct(null);
    uploadedPhotoRef.current = null;
    setErrorMessage("");
    setSuccessMessage("");
  };

  const chooseProductPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Choose a JPEG, PNG, or WebP product photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Choose a product photo smaller than 10 MB.");
      return;
    }
    setErrorMessage("");
    setSuccessMessage("Photo selected. It will upload to your product when you save the draft.");
    setProductPhoto(file);
    uploadedPhotoRef.current = null;
  };

  const releaseMicrophone = () => {
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
  };

  const startBrowserRecognition = () => {
    const recognition = createBrowserSpeechRecognition(browserLanguage);
    if (!recognition) {
      setBrowserSupported(false);
      setErrorMessage("Browser SpeechRecognition is not available here. Use localhost or HTTPS and a browser that supports the speech API.");
      return;
    }
    resetListingPipeline();
    browserTranscriptRef.current = "";
    browserRecognitionErrorRef.current = "";
    setBrowserStatusMessage("Browser recognition is active. CraftBridge is not receiving audio.");
    setTranscriptionProvider("browser");
    setTranscriptionPhase("loading");
    setUploadProgress(0);
    setRecordingPhase("requesting");
    recordingStartedAtRef.current = Date.now();
    recognition.onresult = (event) => {
      const finalResults: string[] = [];
      for (let index = 0; index < event.results.length; index += 1) {
        const item = event.results[index];
        if (item?.isFinal && item[0]?.transcript) finalResults.push(item[0].transcript.trim());
      }
      browserTranscriptRef.current = finalResults.join(" ").trim();
      if (browserTranscriptRef.current) setOriginalTranscription(browserTranscriptRef.current);
    };
    recognition.onerror = (event) => {
      browserRecognitionErrorRef.current = browserSpeechErrorMessage(event.error);
    };
    recognition.onend = () => {
      stopTimer();
      browserRecognitionRef.current = null;
      setRecordingDuration(Math.min(90, Math.floor((Date.now() - recordingStartedAtRef.current) / 1000)));
      setRecordingPhase("ready");
      const message = browserRecognitionErrorRef.current;
      if (message) {
        setTranscriptionPhase("error");
        setErrorMessage(message);
        setBrowserStatusMessage(message);
        return;
      }
      const text = browserTranscriptRef.current;
      if (!text) {
        setTranscriptionPhase("error");
        setErrorMessage("No speech was detected. Try again and speak closer to the microphone.");
        setBrowserStatusMessage("No speech was detected.");
        return;
      }
      const language = browserLanguage.slice(0, 2).toLowerCase();
      setOriginalTranscription(text);
      setDetectedLanguage(language);
      setTranslated(false);
      setEnglishManuallyEdited(false);
      setTranscriptionProvider("browser");
      setTranscriptionPhase("ready");
      if (language === "en") {
        setEnglishTranscription(text);
        setTranslationPhase("ready");
        setBrowserStatusMessage("Browser transcription is ready. No audio was sent to CraftBridge.");
      } else {
        setEnglishTranscription("");
        setTranslationPhase("error");
        setBrowserStatusMessage("Browser mode transcribes only. Type the English version below or switch back to Groq when its free tier is available.");
      }
      setErrorMessage("");
    };
    browserRecognitionRef.current = recognition;
    try {
      recognition.start();
      setRecordingPhase("recording");
      setRecordingDuration(0);
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartedAtRef.current) / 1000);
        if (elapsed >= 90) {
          setRecordingDuration(90);
          stopRecording();
          return;
        }
        setRecordingDuration(elapsed);
      }, 250);
    } catch {
      browserRecognitionRef.current = null;
      setRecordingPhase("idle");
      setTranscriptionPhase("error");
      setErrorMessage("The browser could not start speech recognition. Check microphone permission and try again.");
    }
  };

  const startRecording = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    if (voiceMode === "browser") {
      startBrowserRecognition();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErrorMessage("This browser cannot record audio. Upload an audio file to continue.");
      return;
    }
    setRecordingPhase("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const candidates = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"];
      const mimeType = candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate));
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const actualMimeType = recorder.mimeType || audioChunksRef.current.find((chunk) => chunk.type)?.type || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: actualMimeType });
        releaseMicrophone();
        setRecordingDuration(Math.floor((Date.now() - recordingStartedAtRef.current) / 1000));
        if (blob.size === 0) {
          setRecordingPhase("idle");
          setErrorMessage("No audio was captured. Check microphone permission and try again.");
          return;
        }
        const mime = blob.type.toLowerCase();
        const extension = mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : mime.includes("wav") ? "wav" : mime.includes("mpeg") ? "mp3" : "webm";
        setAudioAsset(blob);
        setAudioName(`voice-product.${extension}`);
        setRecordingPhase("ready");
      };
      recorder.onerror = () => {
        stopTimer();
        releaseMicrophone();
        setRecordingPhase("idle");
        setErrorMessage("The browser could not finish recording. Please try again or upload an audio file.");
      };
      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      recordingStartedAtRef.current = Date.now();
      setRecordingDuration(0);
      setRecordingPhase("recording");
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartedAtRef.current) / 1000);
        if (elapsed >= 90) {
          setRecordingDuration(90);
          stopRecording();
          return;
        }
        setRecordingDuration(elapsed);
      }, 250);
    } catch (error) {
      releaseMicrophone();
      setRecordingPhase("idle");
      const name = error instanceof DOMException ? error.name : "";
      setErrorMessage(name === "NotAllowedError" || name === "SecurityError"
        ? "Microphone access was denied. Allow microphone access in your browser settings, or upload an audio file."
        : name === "NotFoundError"
          ? "No microphone was found. Connect a microphone or upload an audio file."
          : "Could not start microphone recording. Check browser permission and try again.");
    }
  };

  const stopRecording = () => {
    stopTimer();
    if (browserRecognitionRef.current) {
      browserRecognitionRef.current.stop();
      return;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  };

  const clearRecording = () => {
    stopTimer();
    if (browserRecognitionRef.current) {
      browserRecognitionRef.current.onend = null;
      browserRecognitionRef.current.onerror = null;
      browserRecognitionRef.current.abort();
      browserRecognitionRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    releaseMicrophone();
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
    setAudioAsset(null);
    setAudioName("");
    setRecordingDuration(0);
    setRecordingPhase("idle");
    resetListingPipeline();
  };

  const chooseAudioFile = (file: File) => {
    if (!file) return;
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    const supportedExtensions = [".aac", ".flac", ".m4a", ".mp3", ".mp4", ".mpga", ".mpeg", ".oga", ".ogg", ".wav", ".webm"];
    if (!supportedExtensions.includes(extension) || (file.type && !file.type.startsWith("audio/") && file.type !== "video/mp4" && file.type !== "application/octet-stream")) {
      setErrorMessage("Choose an audio file to transcribe.");
      return;
    }
    if (file.size === 0) {
      setErrorMessage("The selected audio file is empty.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Choose an audio file smaller than 10 MB. This limit follows the current Django upload setting.");
      return;
    }
    const activeRecorder = mediaRecorderRef.current;
    if (activeRecorder && activeRecorder.state !== "inactive") {
      activeRecorder.onstop = null;
      activeRecorder.onerror = null;
      activeRecorder.stop();
    }
    stopTimer();
    releaseMicrophone();
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setErrorMessage("");
    setSuccessMessage("");
    setAudioAsset(file);
    setAudioName(file.name);
    setRecordingDuration(0);
    setRecordingPhase("ready");
    resetListingPipeline();
  };

  const handleAudioDuration = (duration: number) => {
    if (!Number.isFinite(duration)) return;
    if (duration > 90) {
      setAudioAsset(null);
      setAudioName("");
      setRecordingDuration(0);
      setRecordingPhase("idle");
      setErrorMessage("Audio recordings must be 90 seconds or shorter. Trim the file and upload it again.");
      return;
    }
    setRecordingDuration(Math.floor(duration));
  };

  const handleTranscribe = async () => {
    if (!audioAsset || voiceMode !== "groq") return;
    setErrorMessage("");
    setSuccessMessage("");
    setTranscriptionPhase("loading");
    setTranslationPhase("idle");
    setEnglishTranscription("");
    setOriginalTranscription("");
    setTranslationError("");
    setEnglishManuallyEdited(false);
    setTranscriptionProvider("groq");
    setBrowserStatusMessage("");
    setListing(null);
    setListingPhase("idle");
    try {
      const result = await transcribeVoiceProduct(audioAsset, audioName || "recording.webm", setUploadProgress);
      setUploadProgress(null);
      setOriginalTranscription(result.original_transcription);
      setDetectedLanguage(result.detected_language);
      setTranslated(result.translated);
      setTranscriptionProvider(result.provider);
      setTranscriptionPhase("ready");
      setGroqUnavailable(false);
      if (result.translation_error) {
        setTranslationError(result.translation_error);
        setEnglishTranscription("");
        setTranslationPhase("error");
        setGroqUnavailable(true);
        setErrorMessage(result.translation_error);
      } else if (result.english_transcription) {
        setEnglishTranscription(result.english_transcription);
        setTranslationPhase("ready");
        setSuccessMessage(result.translated ? "English translation is ready for review." : "The transcription is already in English.");
      } else {
        setEnglishTranscription("");
        setTranslationPhase("error");
        setTranslationError("Groq returned no English translation. Enter the English product details manually.");
      }
    } catch (error) {
      setUploadProgress(null);
      setTranscriptionPhase("error");
      setErrorMessage(getApiErrorMessage(error));
      const code = getErrorCode(error);
      const responseStatus = typeof error === "object" && error !== null && "response" in error
        ? (error as { response?: { status?: number } }).response?.status
        : undefined;
      setGroqUnavailable([
        "free_tier_confirmation_required",
        "integration_not_configured",
        "provider_authentication_failed",
        "provider_rate_limited",
        "free_tier_unavailable",
        "provider_timeout",
        "provider_unavailable",
        "unsupported_model_configuration",
        "DEMO_ACCESS_NOT_INITIALIZED",
      ].includes(code) || code.startsWith("DEMO_ACCESS_") || responseStatus === 503);
    }
  };

  const handleEnglishChange = (value: string) => {
    setEnglishTranscription(value);
    setEnglishManuallyEdited(true);
    setTranslationError("");
    setTranslationPhase(value.trim() ? "ready" : "idle");
    setErrorMessage("");
    setListing(null);
    setListingPhase("idle");
    setSavedProduct(null);
    setSuccessMessage("");
  };

  const handleChooseBrowser = () => {
    if (!browserSupported) return;
    clearRecording();
    setVoiceMode("browser");
    setBrowserStatusMessage("Browser Speech selected. Your audio stays in the browser and is not uploaded to CraftBridge.");
    setErrorMessage("");
  };

  const handleChooseGroq = () => {
    clearRecording();
    setVoiceMode("groq");
    setBrowserStatusMessage("");
  };

  const handleCopyOriginal = async () => {
    try {
      await navigator.clipboard.writeText(originalTranscription);
      setSuccessMessage("Original transcription copied.");
    } catch {
      setErrorMessage("Could not access the clipboard. Select the original transcription and copy it manually.");
    }
  };

  const handleGenerateListing = async () => {
    if (!englishTranscription.trim() || listingPhase === "loading") return;
    setErrorMessage("");
    setSuccessMessage("");
    setListingPhase("loading");
    setListing(null);
    setSavedProduct(null);
    setDescriptionManuallyEdited(false);
    setShowRegenerateConfirmation(false);
    try {
      const result = await generateProductDescription(
        englishTranscription.trim(),
        additionalDetails.trim() ? { artisan_notes: additionalDetails.trim() } : {},
      );
      const draft = {
        title: result.title,
        description: result.description,
        category: result.category,
        tags: result.tags,
        keywords: result.keywords,
      };
      setListing(draft);
      const matched = categoryMatch(result.category, categories);
      setCategorySelectionTouched(false);
      setCategoryId(matched ? String(matched.id) : "");
      setListingPhase("ready");
      setSuccessMessage("Description generated. Review and edit every field before approving and saving.");
    } catch (error) {
      setListingPhase("error");
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  const regenerateDescription = async () => {
    if (!englishTranscription.trim() || !listing) return;
    setErrorMessage("");
    setSuccessMessage("");
    setShowRegenerateConfirmation(false);
    setIsRegenerating(true);
    try {
      const result = await generateProductDescription(
        englishTranscription.trim(),
        additionalDetails.trim() ? { artisan_notes: additionalDetails.trim() } : {},
      );
      setListing((current) => current ? { ...current, description: result.description } : current);
      setDescriptionManuallyEdited(false);
      setSuccessMessage("Description regenerated. Review it before saving.");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleRegenerateDescription = () => {
    if (!englishTranscription.trim() || !listing || isRegenerating) return;
    if (descriptionManuallyEdited) {
      setShowRegenerateConfirmation(true);
      return;
    }
    void regenerateDescription();
  };

  const productPayload = (): ProductWritePayload | null => {
    if (!listing) return null;
    const parsedPrice = Number(price);
    if (!listing.title.trim() || !listing.description.trim()) {
      setErrorMessage("Add a product title and description before saving.");
      return null;
    }
    if (!categoryId) {
      setErrorMessage("Choose a category from the categories available in your catalog.");
      return null;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage("Enter the price you want to charge. Price is not generated by AI.");
      return null;
    }
    if (purchaseMode === "auction") {
      const startPrice = Number(auctionStartingPrice);
      const increment = Number(auctionIncrement);
      if (!Number.isFinite(startPrice) || startPrice <= 0 || !Number.isFinite(increment) || increment <= 0) {
        setErrorMessage("Enter a positive auction starting bid and minimum bid increment.");
        return null;
      }
      if (!auctionEndsAt || new Date(auctionEndsAt).getTime() <= Date.now()) {
        setErrorMessage("Choose an auction closing time in the future.");
        return null;
      }
    }
    if (purchaseMode === "booking" && (!Number.isFinite(Number(bookingPrice)) || Number(bookingPrice) <= 0)) {
      setErrorMessage("Enter a positive booking price.");
      return null;
    }
    if (purchaseMode === "booking" && bookingCapacity.trim() && (!Number.isInteger(Number(bookingCapacity)) || Number(bookingCapacity) < 1)) {
      setErrorMessage("Available booking slots must be a positive whole number, or leave the field blank for unlimited capacity.");
      return null;
    }
    return {
      title: listing.title.trim(),
      description: listing.description.trim(),
      source_transcription: originalTranscription.trim() || englishTranscription.trim(),
      category: Number(categoryId),
      price: parsedPrice.toFixed(2),
      stock_quantity: 1,
      purchase_mode: purchaseMode,
      tags: listing.tags.map((tag) => tag.trim()).filter(Boolean),
      keywords: listing.keywords.map((keyword) => keyword.trim()).filter(Boolean),
    };
  };

  const persistDraft = async (): Promise<ProductRecord | null> => {
    const payload = productPayload();
    if (!payload) return null;
    setIsSaving(true);
    setErrorMessage("");
    try {
      const product = savedProduct ? await updateProduct(savedProduct.id, payload) : await createProduct(payload);
      setSavedProduct(product);
      if (purchaseMode === "auction") {
        await configureAuction(product.id, {
          starting_price: Number(auctionStartingPrice).toFixed(2),
          minimum_increment: Number(auctionIncrement).toFixed(2),
          ends_at: new Date(auctionEndsAt).toISOString(),
        });
      } else if (purchaseMode === "booking") {
        await configureBookingOffer(product.id, {
          booking_price: Number(bookingPrice).toFixed(2),
          capacity: bookingCapacity.trim() ? Number(bookingCapacity) : null,
          terms: bookingTerms.trim(),
          active: true,
        });
      }
      const uploadedPhoto = uploadedPhotoRef.current;
      if (productPhoto && (!uploadedPhoto || uploadedPhoto.productId !== product.id || uploadedPhoto.file !== productPhoto)) {
        await uploadProductImage(product.id, productPhoto);
        uploadedPhotoRef.current = { productId: product.id, file: productPhoto };
      }
      return product;
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSuccessMessage("");
    const product = await persistDraft();
    if (product) setSuccessMessage("Product saved as a draft. You can publish it after review.");
  };

  const handlePublish = async () => {
    setSuccessMessage("");
    const product = await persistDraft();
    if (!product) return;
    setIsPublishing(true);
    setErrorMessage("");
    try {
      const published = await publishProduct(product.id);
      setSavedProduct(published);
      setSuccessMessage("Your product listing is published.");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsPublishing(false);
    }
  };

  const formatError = errorMessage && <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{errorMessage}</p>;
  const formatSuccess = successMessage && <p role="status" className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-3 py-2.5 text-sm text-on-surface">{successMessage}</p>;

  return (
    <StitchScreen id="voice-product-entry" bodyClassName="min-h-screen bg-surface text-on-surface antialiased selection:bg-secondary-container">
      <header className="fixed inset-x-0 top-0 z-50 bg-surface/90 pt-safe shadow-[0_1px_8px_rgba(44,24,16,0.04)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-margin-mobile">
          <div className="flex min-w-0 items-center gap-3">
            <Link aria-label="Return to artisan workspace" to="/artisan/home" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-on-surface transition hover:bg-surface-container">
              <MaterialIcon>arrow_back</MaterialIcon>
            </Link>
            <img alt="CraftBridge AI" className="h-8 w-8 rounded-lg object-cover" src={craftbridgeLogo} />
            <h1 className="truncate text-base font-semibold text-on-surface">Voice-to-product studio</h1>
          </div>
          <AccountMenu roleHint="artisan" avatarSrc={lakshmiPotter} />
        </div>
      </header>

      <main data-api-integrated className="mx-auto w-full max-w-7xl px-margin-mobile pb-28 pt-20 md:pt-24">
        <section className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-low p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
          <div className="max-w-3xl">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-tertiary/10 px-2.5 py-1 text-xs font-semibold text-tertiary">
              <MaterialIcon className="text-[16px]">auto_awesome</MaterialIcon>
              Artisan AI Studio
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-on-surface md:text-3xl">Describe your craft. Build your listing.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-variant">Record in the language you speak. Review the transcription and English translation, then edit the AI draft before it is saved.</p>
          </div>
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container sm:flex">
            <MaterialIcon className="text-[26px]">record_voice_over</MaterialIcon>
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="space-y-5">
            {!savedProduct && <section aria-labelledby="product-photo-heading" className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary"><MaterialIcon className="text-[18px]">photo_camera</MaterialIcon></span>
                <div>
                  <h3 id="product-photo-heading" className="font-semibold text-on-surface">Add a product photo</h3>
                  <p className="text-xs text-on-surface-variant">Use your camera or choose a file. The original is uploaded when you save the product draft.</p>
                </div>
              </div>
              <div className="flex aspect-[4/3] max-h-72 items-center justify-center overflow-hidden rounded-xl bg-surface-container p-3">
                {productPhotoPreviewUrl ? <img src={productPhotoPreviewUrl} alt="Selected product photo preview" className="max-h-full max-w-full rounded-lg object-contain" /> : <div className="text-center text-sm text-on-surface-variant"><MaterialIcon className="mb-2 text-[32px] text-outline">image</MaterialIcon><p>No product photo selected</p></div>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={(event) => { event.stopPropagation(); photoCameraInputRef.current?.click(); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container"><MaterialIcon className="text-[18px]">photo_camera</MaterialIcon>{productPhoto ? "Retake photo" : "Take photo"}</button>
                <button type="button" onClick={(event) => { event.stopPropagation(); photoFileInputRef.current?.click(); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface transition hover:bg-surface-container"><MaterialIcon className="text-[18px]">folder_open</MaterialIcon>{productPhoto ? "Upload different" : "Upload product photo"}</button>
                {productPhoto && <button type="button" onClick={(event) => { event.stopPropagation(); setProductPhoto(null); setSuccessMessage(""); uploadedPhotoRef.current = null; }} className="min-h-10 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/5">Remove photo</button>}
              </div>
              <input ref={photoCameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Retake product photo with camera" onChange={chooseProductPhoto} />
              <input ref={photoFileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose a product photo from your files" onChange={chooseProductPhoto} />
              {productPhoto && <p className="mt-2 truncate text-xs text-on-surface-variant" title={productPhoto.name}>{productPhoto.name}</p>}
            </section>}

            <VoiceRecorder
              mode={voiceMode}
              recordingPhase={recordingPhase}
              duration={recordingDuration}
              fileName={audioName}
              audioPreviewUrl={audioPreviewUrl}
              hasAudio={Boolean(audioAsset)}
              language={browserLanguage}
              transcriptionPhase={transcriptionPhase}
              uploadProgress={uploadProgress}
              browserSupported={browserSupported}
              groqUnavailable={groqUnavailable}
              statusMessage={browserStatusMessage}
              onLanguageChange={setBrowserLanguage}
              onChooseBrowser={handleChooseBrowser}
              onChooseGroq={handleChooseGroq}
              onStart={() => { void startRecording(); }}
              onStop={stopRecording}
              onUpload={chooseAudioFile}
              onClear={clearRecording}
              onTranscribe={() => { void handleTranscribe(); }}
              onAudioDuration={handleAudioDuration}
            />

            <TranscriptionEditor
              phase={transcriptionPhase}
              translationPhase={translationPhase}
              originalTranscription={originalTranscription}
              englishTranscription={englishTranscription}
              detectedLanguage={detectedLanguage}
              translated={translated}
              englishManuallyEdited={englishManuallyEdited}
              provider={transcriptionProvider}
              translationError={translationError}
              helperMessage={browserStatusMessage}
              onEnglishChange={handleEnglishChange}
              onCopyOriginal={() => { void handleCopyOriginal(); }}
            />

            <label className="block space-y-1.5 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
              <span className="text-sm font-semibold text-on-surface">Additional product details (optional)</span>
              <textarea
                value={additionalDetails}
                onChange={(event) => setAdditionalDetails(event.target.value)}
                rows={3}
                maxLength={500}
                aria-label="Additional product details for description generation"
                placeholder="Add a detail that was not captured in the recording."
                className="w-full resize-y rounded-xl border border-outline-variant bg-surface p-3 text-sm leading-relaxed text-on-surface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <span className="block text-xs text-on-surface-variant">Supplement the transcription with facts you provide. Conflicting details are left out for you to clarify.</span>
            </label>
          </div>

          <div className="space-y-5">
            <section aria-labelledby="listing-step-heading" className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center gap-3">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${listingPhase === "ready" ? "bg-tertiary text-on-tertiary" : "bg-primary text-on-primary"}`}>4</span>
                <div>
                  <h3 id="listing-step-heading" className="font-semibold text-on-surface">Generate and review product description</h3>
                  <p className="text-xs text-on-surface-variant">Groq uses the reviewed English transcription and your optional details. Review every field before saving.</p>
                </div>
              </div>

              {!listing && <div className="flex min-h-48 flex-col items-center justify-center rounded-xl bg-surface p-5 text-center">
                {listingPhase === "loading" ? <>
                  <span className="mb-3 h-9 w-9 animate-spin rounded-full border-[3px] border-primary/15 border-t-primary" />
                  <p role="status" className="font-semibold text-on-surface">Generating your product description...</p>
                  <p className="mt-1 text-xs text-on-surface-variant">Creating a title, description, category, tags and keywords from your text.</p>
                </> : <>
                  <MaterialIcon className="mb-2 text-[30px] text-outline">inventory_2</MaterialIcon>
                  <p className="font-medium text-on-surface">Your listing preview will appear here</p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-on-surface-variant">Finish the transcription and English text first. No sample or placeholder listing is submitted.</p>
                  <button type="button" disabled={!englishTranscription.trim()} onClick={(event) => { event.stopPropagation(); void handleGenerateListing(); }} className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-50">
                    <MaterialIcon className="text-[18px]">auto_awesome</MaterialIcon>
                    Generate Description
                  </button>
                </>}
              </div>}

              {listing && <div className="space-y-4 rounded-xl bg-surface p-4 sm:p-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-on-surface-variant">Product title</span>
                  <input value={listing.title} maxLength={160} onChange={(event) => setListing((current) => current ? { ...current, title: event.target.value } : current)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-on-surface-variant">Product description</span>
                  <textarea value={listing.description} rows={7} maxLength={5000} onChange={(event) => { setDescriptionManuallyEdited(true); setListing((current) => current ? { ...current, description: event.target.value } : current); }} className="w-full resize-y rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm leading-relaxed text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface-variant">Suggested category: {listing.category}</span>
                    <select value={categoryId} onChange={(event) => { setCategorySelectionTouched(true); setCategoryId(event.target.value); }} disabled={categoriesLoading || Boolean(categoryError) || categories.length === 0} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60">
                      <option value="">Choose a catalog category</option>
                      {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
                    </select>
                    {categoriesLoading && <span role="status" className="text-xs text-on-surface-variant">Loading catalog categories...</span>}
                    {categoryError && <span role="alert" className="block text-xs text-error">Could not load categories: {categoryError} <button type="button" onClick={() => { void loadCategories(); }} className="ml-1 font-semibold underline">Retry</button></span>}
                    {!categoriesLoading && !categoryError && categories.length === 0 && <span role="alert" className="block text-xs text-error">The product catalog is empty. Run the backend product-category migration, then retry. <button type="button" onClick={() => { void loadCategories(); }} className="ml-1 font-semibold underline">Retry</button></span>}
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface-variant">{purchaseMode === "normal" ? "Selling price" : "Product reference price"} (INR), editable by you</span>
                    <input type="number" min="0.01" step="0.01" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Enter your price" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                    <span className="block text-[11px] text-on-surface-variant">You choose the final price. Any estimate below is guidance only.</span>
                  </label>
                </div>
                <section className="space-y-3 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4">
                  <div><h3 className="text-sm font-semibold text-on-surface">How will this product be sold?</h3><p className="mt-1 text-xs text-on-surface-variant">The marketplace shows only the actions that match your selected sale format.</p></div>
                  <label className="block max-w-md space-y-1.5"><span className="text-xs font-semibold text-on-surface-variant">Sale format</span><select value={purchaseMode} disabled={Boolean(savedProduct?.is_published)} onChange={(event) => setPurchaseMode(event.target.value as ProductPurchaseMode)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary disabled:opacity-60"><option value="normal">Normal product — Buy Now and Add to Cart</option><option value="auction">Auction — buyers place bids</option><option value="booking">Booking offer — buyers reserve slots</option></select></label>
                  {purchaseMode === "auction" && <div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1.5"><span className="text-xs font-semibold text-on-surface-variant">Starting bid (INR)</span><input type="number" min="0.01" step="0.01" value={auctionStartingPrice} onChange={(event) => setAuctionStartingPrice(event.target.value)} placeholder="Set starting bid" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm" /></label><label className="space-y-1.5"><span className="text-xs font-semibold text-on-surface-variant">Minimum bid increment (INR)</span><input type="number" min="0.01" step="0.01" value={auctionIncrement} onChange={(event) => setAuctionIncrement(event.target.value)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm" /></label><label className="space-y-1.5 sm:col-span-2"><span className="text-xs font-semibold text-on-surface-variant">Auction closes</span><input type="datetime-local" value={auctionEndsAt} onChange={(event) => setAuctionEndsAt(event.target.value)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm sm:max-w-md" /><span className="block text-xs text-on-surface-variant">Auction begins when these settings are saved. Set a future closing time.</span></label></div>}
                  {purchaseMode === "booking" && <div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1.5"><span className="text-xs font-semibold text-on-surface-variant">Booking price per slot (INR)</span><input type="number" min="0.01" step="0.01" value={bookingPrice} onChange={(event) => setBookingPrice(event.target.value)} placeholder="Set booking price" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm" /></label><label className="space-y-1.5"><span className="text-xs font-semibold text-on-surface-variant">Available slots (optional)</span><input type="number" min="1" step="1" value={bookingCapacity} onChange={(event) => setBookingCapacity(event.target.value)} placeholder="No fixed limit" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm" /><span className="block text-xs text-on-surface-variant">Leave blank for no fixed capacity.</span></label><label className="space-y-1.5 sm:col-span-2"><span className="text-xs font-semibold text-on-surface-variant">Booking terms</span><textarea rows={3} maxLength={5000} value={bookingTerms} onChange={(event) => setBookingTerms(event.target.value)} placeholder="Describe what the buyer is reserving and any conditions." className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm" /></label></div>}
                </section>
                <PriceEstimatePanel
                  category={categories.find((item) => String(item.id) === categoryId)?.name ?? (isUsableCategorySuggestion(listing.category) ? listing.category : "")}
                  onUseRecommendedPrice={setPrice}
                />
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-on-surface-variant">Tags (comma separated)</span>
                  <input value={listing.tags.join(", ")} onChange={(event) => setListing((current) => current ? { ...current, tags: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) } : current)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-on-surface-variant">Search keywords (comma separated)</span>
                  <input value={listing.keywords.join(", ")} onChange={(event) => setListing((current) => current ? { ...current, keywords: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) } : current)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                </label>
                <button type="button" disabled={isRegenerating || !englishTranscription.trim()} onClick={(event) => { event.stopPropagation(); handleRegenerateDescription(); }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:opacity-50">
                  <MaterialIcon className="text-[18px]">autorenew</MaterialIcon>
                  {isRegenerating ? "Regenerating description..." : "Regenerate description"}
                </button>
                {showRegenerateConfirmation && <div role="group" aria-labelledby="regenerate-confirmation-label" className="rounded-lg border border-secondary/30 bg-secondary-container/50 p-3">
                  <p id="regenerate-confirmation-label" className="text-sm font-medium text-on-surface">Replace your edited description with a new AI draft? Your other edited fields will stay unchanged.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setShowRegenerateConfirmation(false)} className="min-h-9 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-on-surface">Keep my edit</button>
                    <button type="button" disabled={isRegenerating} onClick={() => { void regenerateDescription(); }} className="min-h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary disabled:opacity-60">Replace description</button>
                  </div>
                </div>}
              </div>}

              {listing && <div className="mt-4 space-y-3 border-t border-outline-variant/50 pt-4">
                {savedProduct && <p role="status" className="text-xs text-on-surface-variant">Draft product #{savedProduct.id}{savedProduct.is_published ? " is published" : " is saved and unpublished"}.</p>}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button type="button" disabled={isSaving || isPublishing || isRegenerating} onClick={(event) => { event.stopPropagation(); void handleSaveDraft(); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface px-4 text-sm font-semibold text-on-surface transition hover:bg-surface-container disabled:cursor-wait disabled:opacity-60">
                    {isSaving && !isPublishing ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /> : <MaterialIcon className="text-[18px]">save</MaterialIcon>}
                    {isSaving && !isPublishing ? "Saving draft..." : savedProduct ? "Save approved changes" : "Approve & Save"}
                  </button>
                  {savedProduct && !savedProduct.is_published && <button type="button" disabled={isSaving || isPublishing || isRegenerating} onClick={(event) => { event.stopPropagation(); void handlePublish(); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:cursor-wait disabled:opacity-60">
                    {isPublishing ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/20 border-t-on-primary" /> : <MaterialIcon className="text-[18px]">publish</MaterialIcon>}
                    {isPublishing ? "Publishing..." : "Save and publish"}
                  </button>}
                </div>
              </div>}
            </section>

            {savedProduct && !isSaving && <ProductImageEnhancer key={savedProduct.id} productId={savedProduct.id} />}
            {listing && !savedProduct && <p className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 text-sm text-on-surface-variant">Save the product draft to attach its photo, compare the original and enhanced versions, and choose which image to use in the listing.</p>}

            {formatError}
            {formatSuccess}

            <div className="flex items-start gap-3 rounded-xl bg-tertiary/10 p-4 text-on-surface">
              <MaterialIcon className="mt-0.5 shrink-0 text-[21px] text-tertiary">verified_user</MaterialIcon>
              <div>
                <p className="text-sm font-semibold text-tertiary">Your words stay yours</p>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">Groq transcription and listing generation stay on the server. Generated fields remain an editable draft until you approve and save them. Product details are not filled in when you did not provide them.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <BottomNavigation variant="artisan" active="products" />
    </StitchScreen>
  );
}
