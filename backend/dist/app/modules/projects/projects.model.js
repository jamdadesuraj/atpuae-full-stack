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
exports.Projects = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const localizedText = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const loc = () => ({ type: localizedText, required: true });
const tagSchema = new mongoose_1.Schema({ name: loc() }, { _id: false });
const amenitySchema = new mongoose_1.Schema({ name: loc(), img: loc() }, { _id: false });
const numberOfUnitsSchema = new mongoose_1.Schema({ label: loc(), count: loc() }, { _id: false });
const availableUnitSchema = new mongoose_1.Schema({
    Community: loc(),
    PropertyName: loc(),
    UnitType: loc(),
    View: loc(),
    UnitCode: loc(),
    Bedroom: loc(),
    Status: {
        type: String,
        enum: ["Available", "Reserved", "Sold"],
        required: true,
    },
}, { _id: false });
const projectsSchema = new mongoose_1.Schema({
    title: loc(),
    subTitle: loc(),
    brandName: loc(),
    shortDesc: loc(),
    desc: loc(),
    tags: { type: [tagSchema], default: [] },
    amenities: { type: [amenitySchema], default: [] },
    numberofUnits: { type: [numberOfUnitsSchema], default: [] },
    avalibleUnits: { type: [availableUnitSchema], default: [] },
    img: { type: String, required: true, trim: true },
    logo: { type: String, required: true, trim: true },
    video: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
    isDeleted: { type: Boolean, default: false },
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            ret.createdAt = new Date(ret.createdAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
            });
            ret.updatedAt = new Date(ret.updatedAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
            });
            return ret;
        },
    },
});
exports.Projects = mongoose_1.default.model("Projects", projectsSchema);
