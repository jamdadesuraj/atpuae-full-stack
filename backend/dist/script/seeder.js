"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Simple seeder: inserts the Yas Golf units table into ONE project (by _id).
 * Save as src/script/seedUnits.ts  ->  npx ts-node-dev --transpile-only src/script/seedUnits.ts
 * Only "avalibleUnits" of that project is replaced. Nothing else is touched.
 */
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const projects_model_1 = require("../app/modules/projects/projects.model"); // <-- adjust if needed
const PROJECT_ID = "6b052203a7f120d533c76333";
const MONGO_URI = process.env.DATABASE_URL;
/* ---------- table data: [unitCode, bedroom, view] ---------- */
const CODE_PREFIX = "YasGolfCollection-";
const COMMUNITY = { en: "YasGolfCollection", ar: "مجموعة ياس غولف" };
const PROPERTY_NAME = { en: "Yas Golf Collection", ar: "مجموعة ياس غولف" };
const UNIT_TYPE = { en: "Apartment", ar: "شقة" };
const B2 = "2BHK", B2M = "2BHK+M", B3 = "3BHK";
const P1 = "PARTIAL 1", P2 = "PARTIAL 2", COMM = "COMMUNITY", FULL = "FULL";
const rows = [
    ["A-01-05", B2, P1],
    ["A-01-06", B2, P1],
    ["A-03-05", B2, P1],
    ["C-G-01", B2M, COMM],
    ["C-G-04", B2, COMM],
    ["C-G-05", B2, COMM],
    ["C-01-06", B2, P1],
    ["C-01-11", B2M, P2],
    ["C-02-05", B2, P1],
    ["C-02-06", B2, P1],
    ["C-09-12", B2M, P2],
    ["D-01-06", B2, P1],
    ["D-01-11", B2M, P2],
    ["D-02-05", B2, P1],
    ["D-02-06", B2, P1],
    ["D-02-12", B2M, P2],
    ["D-03-06", B2, P1],
    ["D-03-12", B2M, P2],
    ["C-02-12", B2M, P2],
    ["C-03-06", B2, P1],
    ["C-03-12", B2M, P2],
    ["C-04-12", B2M, P2],
    ["C-05-12", B2M, P2],
    ["C-06-12", B2M, P2],
    ["C-07-12", B2M, P2],
    ["C-08-12", B2M, P2],
    ["D-04-12", B2M, P2],
    ["E-G-12", B2M, P2],
    ["E-G-13", B2M, COMM],
    ["E-G-14", B2M, COMM],
    ["E-G-15", B2M, COMM],
    ["E-G-16", B2, COMM],
    ["E-G-19", B2, COMM],
    ["E-01-02", B2M, COMM],
    ["E-07-12", B2M, FULL],
    ["E-08-12", B2M, P2],
    ["E-09-06", B2M, P2],
    ["E-09-12", B2, P1],
    ["F-G-05", B2M, P2],
    ["F-G-06", B2, COMM],
    ["F-G-08", B2, COMM],
    ["F-01-03", B2M, COMM],
    ["F-01-04", B2, P1],
    ["F-01-05", B2, P1],
    ["F-01-06", B2, P1],
    ["F-02-05", B2, P1],
    ["F-02-06", B2, P1],
    ["E-01-03", B2, P1],
    ["E-01-04", B2, P1],
    ["E-01-05", B2, P1],
    ["E-01-06", B2, P1],
    ["E-01-11", B2, P1],
    ["E-02-05", B2M, P2],
    ["E-02-06", B2, P1],
    ["E-02-12", B2, P1],
    ["E-03-06", B2M, P2],
    ["E-03-12", B2, P1],
    ["E-04-05", B2M, P2],
    ["E-04-06", B2, P1],
    ["E-04-12", B2, P1],
    ["E-05-12", B2M, P2],
    ["E-06-06", B2M, P2],
    ["E-06-12", B2, P1],
    ["E-07-06", B2M, P2],
    ["G-03-06", B2, P1],
    ["G-04-05", B2, P1],
    ["G-04-06", B2, P1],
    ["G-01-02", B2, P1],
    ["G-02-05", B2M, FULL],
    ["G-02-06", B2, P1],
    ["F-03-05", B2, P1],
    ["F-03-06", B2, P1],
    ["G-07-04", B3, FULL],
];
/* ---------- Arabic ---------- */
const AR = {
    "2BHK": "غرفتا نوم",
    "2BHK+M": "غرفتا نوم + غرفة خادمة",
    "3BHK": "3 غرف نوم",
    "PARTIAL 1": "إطلالة جزئية 1",
    "PARTIAL 2": "إطلالة جزئية 2",
    FULL: "إطلالة كاملة",
    COMMUNITY: "إطلالة على المجتمع",
};
const units = rows.map(([code, bedroom, view]) => ({
    Community: COMMUNITY,
    PropertyName: PROPERTY_NAME,
    UnitType: UNIT_TYPE,
    View: { en: view, ar: AR[view] },
    UnitCode: { en: CODE_PREFIX + code, ar: CODE_PREFIX + code },
    Bedroom: { en: bedroom, ar: AR[bedroom] },
    Status: "Available",
}));
function run() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (!MONGO_URI)
            throw new Error("Set MONGO_URI in .env");
        yield mongoose_1.default.connect(MONGO_URI);
        console.log(`Connected -> db: "${mongoose_1.default.connection.name}"`);
        const res = yield projects_model_1.Projects.updateOne({ _id: PROJECT_ID }, { $set: { avalibleUnits: units } });
        if (!res.matchedCount)
            throw new Error(`No project found with _id ${PROJECT_ID}`);
        const p = yield projects_model_1.Projects.findById(PROJECT_ID)
            .select("title avalibleUnits")
            .lean();
        console.log(`"${(_a = p.title) === null || _a === void 0 ? void 0 : _a.en}" now has ${p.avalibleUnits.length} units`);
        yield mongoose_1.default.disconnect();
    });
}
run().catch((e) => __awaiter(void 0, void 0, void 0, function* () {
    console.error("Failed:", e);
    yield mongoose_1.default.disconnect().catch(() => { });
    process.exit(1);
}));
