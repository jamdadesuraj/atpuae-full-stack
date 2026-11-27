"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.developerRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const developers_controller_1 = require("./developers.controller");
const router = express_1.default.Router();
router.post("/", cloudinary_1.upload.single("img"), developers_controller_1.createDeveloper);
router.get("/", developers_controller_1.getAllDevelopers);
router.get("/:id", developers_controller_1.getDeveloperById);
router.put("/:id", cloudinary_1.upload.single("img"), developers_controller_1.updateDeveloperById);
router.delete("/:id", developers_controller_1.deleteDeveloperById);
exports.developerRouter = router;
