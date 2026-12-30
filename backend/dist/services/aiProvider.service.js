"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAIProviderSettings = exports.getPublicAIProviderSettings = exports.getTaskAIProviderSelection = exports.getAIProviderRuntimeConfig = exports.getAIProviderSettings = exports.getAIProvider = void 0;
const analyticsPostgres_service_1 = require("./analyticsPostgres.service");
const AI_PROVIDER_SETTING_KEY = "ai_provider_configuration";
const VALID_AI_PROVIDERS = new Set(["openai", "groq_replicate"]);
const toTrimmedString = (value) => {
    const normalized = String(value ?? "").trim();
    return normalized ? normalized : null;
};
const toProvider = (value) => VALID_AI_PROVIDERS.has(value)
    ? value
    : "openai";
const toBoolean = (value) => value === true;
const maskSecret = (value) => {
    if (!value) {
        return null;
    }
    if (value.length <= 8) {
        return `${value.slice(0, 2)}***${value.slice(-2)}`;
    }
    return `${value.slice(0, 4)}***${value.slice(-4)}`;
};
const normalizeStoredSettings = (settings) => ({
    provider: toProvider(settings?.provider),
    groqApiKey: toTrimmedString(settings?.groqApiKey),
    replicateApiToken: toTrimmedString(settings?.replicateApiToken),
    fallbackToOpenai: toBoolean(settings?.fallbackToOpenai),
});
const loadStoredSettings = async () => {
    const pool = await (0, analyticsPostgres_service_1.getAnalyticsPool)();
    const result = await pool.query(`
      SELECT setting_value
      FROM admin_settings
      WHERE setting_key = $1
      LIMIT 1
    `, [AI_PROVIDER_SETTING_KEY]);
    const row = result.rows[0];
    return normalizeStoredSettings(row?.setting_value);
};
const getAIProvider = async () => {
    const settings = await loadStoredSettings();
    return settings.provider;
};
exports.getAIProvider = getAIProvider;
const getAIProviderSettings = async () => loadStoredSettings();
exports.getAIProviderSettings = getAIProviderSettings;
const getAIProviderRuntimeConfig = async () => {
    const settings = await loadStoredSettings();
    return {
        provider: settings.provider,
        groqApiKey: settings.groqApiKey || toTrimmedString(process.env.GROQ_API_KEY),
        replicateApiToken: settings.replicateApiToken ||
            toTrimmedString(process.env.REPLICATE_API_TOKEN),
        fallbackToOpenai: settings.fallbackToOpenai ||
            ["1", "true", "yes", "on"].includes(String(process.env.AI_PROVIDER_FALLBACK_TO_OPENAI ?? "")
                .trim()
                .toLowerCase()),
    };
};
exports.getAIProviderRuntimeConfig = getAIProviderRuntimeConfig;
const getTaskAIProviderSelection = async (task) => {
    let base = { provider: "openai", fallbackToOpenai: false };
    try {
        const runtime = await (0, exports.getAIProviderRuntimeConfig)();
        base = { provider: runtime.provider, fallbackToOpenai: runtime.fallbackToOpenai };
    }
    catch {
        // no DB/env access in isolated test contexts; fall back to safe default
    }
    try {
        const fs = await Promise.resolve().then(() => __importStar(require("fs")));
        const path = await Promise.resolve().then(() => __importStar(require("path")));
        const { getStorePath } = await Promise.resolve().then(() => __importStar(require("./aiGrowthEngine/store")));
        const statePath = getStorePath();
        if (!fs.existsSync(statePath)) {
            return { task, provider: base.provider, model: null, enabled: true, source: "global_default", fallbackToOpenai: base.fallbackToOpenai };
        }
        const raw = JSON.parse(fs.readFileSync(statePath, "utf-8"));
        const cfg = Array.isArray(raw?.configs)
            ? raw.configs.find((c) => c?.agentId === task)
            : (Array.isArray(raw?.agentConfigs) ? raw.agentConfigs.find((c) => c?.agentId === task) : null);
        if (!cfg) {
            return { task, provider: base.provider, model: null, enabled: true, source: "global_default", fallbackToOpenai: base.fallbackToOpenai };
        }
        return {
            task,
            provider: toProvider(cfg.provider || base.provider),
            model: toTrimmedString(cfg.model),
            enabled: typeof cfg.enabled === "boolean" ? cfg.enabled : true,
            source: "task_config",
            fallbackToOpenai: base.fallbackToOpenai,
        };
    }
    catch {
        return { task, provider: base.provider, model: null, enabled: true, source: "global_default", fallbackToOpenai: base.fallbackToOpenai };
    }
};
exports.getTaskAIProviderSelection = getTaskAIProviderSelection;
const getPublicAIProviderSettings = async () => {
    const settings = await loadStoredSettings();
    return {
        provider: settings.provider,
        groqApiKeyConfigured: Boolean(settings.groqApiKey),
        groqApiKeyPreview: maskSecret(settings.groqApiKey),
        replicateApiTokenConfigured: Boolean(settings.replicateApiToken),
        replicateApiTokenPreview: maskSecret(settings.replicateApiToken),
        fallbackToOpenai: settings.fallbackToOpenai,
    };
};
exports.getPublicAIProviderSettings = getPublicAIProviderSettings;
const updateAIProviderSettings = async (payload) => {
    const current = await loadStoredSettings();
    const provider = toProvider(payload.provider);
    const nextGroqApiKey = typeof payload.groqApiKey === "string" ? toTrimmedString(payload.groqApiKey) : undefined;
    const nextReplicateApiToken = typeof payload.replicateApiToken === "string"
        ? toTrimmedString(payload.replicateApiToken)
        : undefined;
    const groqApiKey = nextGroqApiKey === undefined ? current.groqApiKey : nextGroqApiKey || current.groqApiKey;
    const replicateApiToken = nextReplicateApiToken === undefined
        ? current.replicateApiToken
        : nextReplicateApiToken || current.replicateApiToken;
    const fallbackToOpenai = typeof payload.fallbackToOpenai === "boolean"
        ? payload.fallbackToOpenai
        : current.fallbackToOpenai;
    const pool = await (0, analyticsPostgres_service_1.getAnalyticsPool)();
    await pool.query(`
      INSERT INTO admin_settings (
        setting_key,
        setting_value,
        created_at,
        updated_at
      )
      VALUES ($1, $2::jsonb, NOW(), NOW())
      ON CONFLICT (setting_key)
      DO UPDATE SET
        setting_value = EXCLUDED.setting_value,
        updated_at = NOW()
    `, [
        AI_PROVIDER_SETTING_KEY,
        JSON.stringify({
            provider,
            groqApiKey,
            replicateApiToken,
            fallbackToOpenai,
        }),
    ]);
    return (0, exports.getPublicAIProviderSettings)();
};
exports.updateAIProviderSettings = updateAIProviderSettings;
