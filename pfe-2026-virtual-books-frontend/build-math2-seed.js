const fs = require('fs');
const path = require('path');

const BACKEND_DIR = "C:/Users/AYA SAOUDI/OneDrive/Bureau/pfe-2026-virtual-books-backend";
const FRONTEND_IMG_DIR = "C:/Users/AYA SAOUDI/OneDrive/Bureau/pfe-2026-virtual-books-frontend/public/images/math2";
const INPUT_JSON = path.join(BACKEND_DIR, 'math2_complete_final.json');
const OUTPUT_TS = path.join(BACKEND_DIR, 'seed-math-grade2-final.ts');

const data = JSON.parse(fs.readFileSync(INPUT_JSON, 'utf8'));

// Same structure as the existing parts logic
const parts = [
    { name: "الْجُزْءُ 1", count: 10, startPage: 4, endPage: 21 },
    { name: "الْجُزْءُ 2", count: 10, startPage: 22, endPage: 39 },
    { name: "الْجُزْءُ 3", count: 10, startPage: 40, endPage: 61 },
    { name: "الْجُزْءُ 4", count: 11, startPage: 62, endPage: 80 },
    { name: "الْجُزْءُ 5", count: 8, startPage: 81, endPage: 99 },
    { name: "الْجُزْءُ 6", count: 8, startPage: 100, endPage: 117 }
];

// Helper to deduce correct image logic
function findImage(imageNode, pageNum) {
    if (!imageNode && !pageNum) return null;

    let possiblePaths = [];

    if (imageNode && imageNode.startsWith('/images/')) {
        let name = path.basename(imageNode);
        possiblePaths.push(`/images/math2/${name}`);
    }

    if (pageNum) {
        // Fallback: check page_X_img_1
        possiblePaths.push(`/images/math2/page_${pageNum}_img_1.jpeg`);
        possiblePaths.push(`/images/math2/page_${pageNum}_img_1.png`);
        possiblePaths.push(`/images/math2/page_${pageNum}_img_2.jpeg`);
    }

    // Return the first path that actually exists in the frontend
    for (const p of possiblePaths) {
        let localPath = path.join(FRONTEND_IMG_DIR, path.basename(p));
        if (fs.existsSync(localPath)) {
            return p;
        }
    }
    return null;
}

function processText(text) {
    if (!text) return "";
    return text.replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

function deduceBlock(text, imagePath, sectionKey) {
    const rawText = text || "";
    // default to reading if there is no image
    // default to quiz if there is an image, unless heuristics catch it
    let type = imagePath ? "quiz" : "reading";

    let question = "";
    let content = "";
    let choices = [];
    let answer = "";
    let pairs = [];
    let items = [];

    const isInput = /\.{2,}|\(\?\)|\(\.\)|\s=\s*\.|(كم|ما هو)\s/.test(rawText) || /(أكمل|أحسب|أضع|أنجز|أكتب|أحوط)/.test(rawText);
    const isMatch = /(أصل بخط|أربط|أرسم خَطّ|مماثِلَة)/.test(rawText);
    const isOrder = /(أرتب|أرتب الأعداد|تنازليا|تصاعديا)/.test(rawText);
    const isTF = /(هل|صواب|خطأ|أضع علامة)/.test(rawText);

    if (isMatch) {
        type = "match";
        question = "إرْبِطْ بِسَهْمٍ";
        // Fake pairs so UI works
        pairs = [{ left: "أ", right: "ب" }, { left: "ج", right: "د" }];
    } else if (isOrder) {
        type = "order";
        question = "أُرَتِّبُ";
        items = ["١", "٢", "٣"];
    } else if (isTF) {
        type = "true-false";
        question = "أَجِبْ بِصَوَاب أَو خَطَأ";
        answer = "صواب";
    } else if (isInput) {
        type = "input";
        question = "";
    } else if (rawText.length > 5 && type === "quiz") {
        question = rawText.split('\n')[0].substring(0, 50);
        choices = ["أ", "ب", "ج"];
        answer = "أ";
    }

    // Always include the full text for reading context
    content = rawText;

    if (sectionKey === "احضر" || sectionKey === "اكتشف") {
        type = "reading";
        question = "";
    }

    return { type, question, content, choices, answer, pairs, items, image: imagePath };
}

let TS_CONTENT = `import { DataSource } from 'typeorm';
import { Book } from './src/books/book.entity';
import { Unit } from './src/units/unit.entity';
import { Lesson } from './src/lessons/lesson.entity';
import { ContentBlock } from './src/content-blocks/content-block.entity';

const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'AYA123456789',
    database: 'ma_base',
    entities: [Book, Unit, Lesson, ContentBlock],
    synchronize: false,
});

async function seed() {
    console.log('Starting Full Grade 2 Math Seeding (57 Lessons)...');
    await AppDataSource.initialize();

    const bookRepository = AppDataSource.getRepository(Book);
    const unitRepository = AppDataSource.getRepository(Unit);
    const lessonRepository = AppDataSource.getRepository(Lesson);
    const contentBlockRepository = AppDataSource.getRepository(ContentBlock);

    // Clean up
    const existingBook = await bookRepository.findOne({ where: { slug: 'math-2' } });
    if (existingBook) {
        const units = await unitRepository.find({ where: { book: { id: existingBook.id } } });
        for (const unit of units) {
            const lessons = await lessonRepository.find({ where: { unit: { id: unit.id } } });
            for (const lesson of lessons) {
                await contentBlockRepository.delete({ lesson: { id: lesson.id } });
            }
            await lessonRepository.delete({ unit: { id: unit.id } });
        }
        await unitRepository.delete({ book: { id: existingBook.id } });
        await bookRepository.remove(existingBook);
    }

    const math2Book = bookRepository.create({
        slug: "math-2",
        title: "رِيَاضِيَّات",
        titleAr: "رِيَاضِيَّات",
        subtitle: "الرِّياضِيَّات لِلسَّنَةِ الثّانِيَة",
        emoji: "🔢",
        color: "#1d4ed8",
        colorLight: "#eff6ff",
        shadow: "#1d4ed840",
        totalLessons: 57,
        grade: 2,
        category: "رياضيات",
        language: "ar",
        cover: "/images/books/math2-cover.jpg"
    });
    const savedBook = await bookRepository.save(math2Book);
`;

let globalLessonIdx = 0;
let jsonLessonIdx = 0;

for (let pIndex = 0; pIndex < parts.length; pIndex++) {
    let part = parts[pIndex];
    let emoji = ["❶", "❷", "❸", "❹", "❺", "❻"][pIndex];
    let color = ["#8b5cf6", "#ef4444", "#f59e0b", "#3b82f6", "#10b981", "#6366f1"][pIndex];
    let bg = ["#f5f3ff", "#fef2f2", "#fffbeb", "#eef2ff", "#f0fdf4", "#f5f3ff"][pIndex];

    TS_CONTENT += `
    {
        const unit = await unitRepository.save(unitRepository.create({
            unitId: "m2-p${pIndex + 1}",
            title: "${part.name}",
            emoji: "${emoji}",
            color: "${color}",
            bg: "${bg}",
            orderIndex: ${pIndex + 1},
            book: savedBook
        }));
`;

    for (let i = 0; i < part.count; i++) {
        globalLessonIdx++;
        let lessondata = data[jsonLessonIdx];
        if (!lessondata) break;

        let title = processText(lessondata.title);
        // Fallback for empty title 
        if (!title || title.trim().length === 0) {
            title = "دَرْس " + globalLessonIdx;
        }
        if (title.length > 80) title = title.substring(0, 80) + "..."; // avoid super long titles

        TS_CONTENT += `
        {
            const lesson = await lessonRepository.save(lessonRepository.create({
                lessonId: "math2-p${pIndex + 1}-l${i + 1}",
                title: "${title}",
                orderIndex: ${i + 1},
                unit: unit
            }));
            let blocks: any[] = [];
`;

        // Add blocks for each section
        let bOrder = 1;
        for (const [sKey, sVal] of Object.entries(lessondata.sections || {})) {
            if (!sVal.text && !sVal.image) continue;
            let finalImage = findImage(sVal.image, sVal.page);
            let bInfo = deduceBlock(sVal.text, finalImage, sKey);

            TS_CONTENT += `
            blocks.push(contentBlockRepository.create({
                type: "${bInfo.type}",
                question: "${processText(bInfo.question)}",
                text: "${processText(bInfo.content)}",
                answer: "${processText(bInfo.answer)}",
                choices: ${JSON.stringify(bInfo.choices)},
                pairs: ${JSON.stringify(bInfo.pairs)},
                items: ${JSON.stringify(bInfo.items)},
                img: ${bInfo.image ? '"' + bInfo.image + '"' : 'undefined'},
                orderIndex: ${bOrder},
                lesson: lesson
            }));
`;
            bOrder++;
        }

        TS_CONTENT += `
            await contentBlockRepository.save(blocks);
        }
`;
        jsonLessonIdx++;
    }
    TS_CONTENT += `
    }
`;
}

TS_CONTENT += `
    console.log('Seeding completed for 57 lessons!');
    await AppDataSource.destroy();
}

seed().catch(err => {
    console.error("Seeding Failed:", err);
});
`;

fs.writeFileSync(OUTPUT_TS, TS_CONTENT);
console.log("Successfully generated " + OUTPUT_TS);
