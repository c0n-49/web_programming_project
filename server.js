const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;



// 미들웨어 설정
app.use(cors());
app.use(express.json()); // JSON 형태의 데이터 통신을 위한 설정
app.use(express.urlencoded({ extended: true }));

// 정적 파일(HTML, 이미지 등)을 서비스하기 위한 폴더 지정
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 서버가 잘 작동하는지 확인하는 기본 라우터 (API)
app.get('/api/status', (req, res) => {
    res.json({ message: "서버가 정상적으로 실행 중입니다!" });
});

const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');

// ==========================================
// 1. 데이터베이스 연결 및 테이블 생성
// ==========================================
// 서버 폴더에 database.sqlite 라는 파일 형태로 DB가 생성됩니다.
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error(err.message);
    else console.log('데이터베이스 연결 성공!');
});

db.serialize(() => {
    // 게시글 테이블 (번호, 작성자, 내용, 이미지주소, 작성시간)
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author TEXT,
        content TEXT,
        imageUrl TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 댓글 테이블 (번호, 게시글번호, 작성자, 내용, 작성시간)
    db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        postId INTEGER,
        author TEXT,
        content TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// ==========================================
// 2. 이미지 업로드 설정 (Multer)
// ==========================================
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: function(req, file, cb) {
        // 이미지 이름이 겹치지 않도록 현재 시간을 파일명에 붙여서 저장합니다.
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 3. 백엔드 API 라우터 (프론트엔드와 통신할 창구)
// ==========================================

// [API] 새 게시글 작성 (이미지 포함)
app.post('/api/posts', upload.single('image'), (req, res) => {
    const { author, content } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const sql = `INSERT INTO posts (author, content, imageUrl) VALUES (?, ?, ?)`;
    db.run(sql, [author, content, imageUrl], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "게시글이 성공적으로 등록되었습니다!" });
    });
});

// [API] 모든 게시글 불러오기
app.get('/api/posts', (req, res) => {
    db.all(`SELECT * FROM posts ORDER BY createdAt DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
// [API] 특정 게시글에 댓글 등록하기
app.post('/api/posts/:postId/comments', (req, res) => {
    const { postId } = req.params;
    const { author, content } = req.body;

    const sql = `INSERT INTO comments (postId, author, content) VALUES (?, ?, ?)`;
    db.run(sql, [postId, author, content], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "댓글이 성공적으로 등록되었습니다!" });
    });
});

// [API] 특정 게시글의 모든 댓글 불러오기
app.get('/api/posts/:postId/comments', (req, res) => {
    const { postId } = req.params;

    const sql = `SELECT * FROM comments WHERE postId = ? ORDER BY createdAt ASC`;
    db.all(sql, [postId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
// 서버 실행
app.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});