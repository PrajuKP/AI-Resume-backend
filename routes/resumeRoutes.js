const express = require("express");
const router = express.Router();
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const nlp = require("compromise");

const upload = multer({ dest: "uploads/" });

router.post("/analyze", upload.single("resume"), async (req, res) => {
    try {
        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdfParse(dataBuffer);
        const text = pdfData.text;

        // ---- Extract Years of Experience ----
        const experienceMatch = text.match(/(\d+)\+?\s+years?/i);
        const experience = experienceMatch ? experienceMatch[0] : "Not mentioned";

        // ---- Extract Possible Companies ----
        const doc = nlp(text);
        const companies = doc.organizations().out("array");

        // ---- Skill Keywords List ----
        const skillKeywords = [
            "JavaScript", "React", "Node", "MongoDB",
            "Python", "Java", "SQL", "HTML", "CSS",
            "AWS", "Docker", "Kubernetes", "C++",
            "Machine Learning", "Data Science"
        ];

        const skills = skillKeywords.filter(skill =>
            text.toLowerCase().includes(skill.toLowerCase())
        );

        // ---- Detect Domain ----
        let domain = "General";
        if (skills.includes("React") || skills.includes("Node"))
            domain = "Web Development";
        if (skills.includes("Machine Learning") || skills.includes("Data Science"))
            domain = "Data Science";

        res.json({
            extractedText: text,
            ai: {
                domain,
                experience,
                companies,
                skills
            }
        });

    } catch (error) {
        console.error("ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;