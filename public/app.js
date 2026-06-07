const API_URL = 'http://localhost:3000/api';

const postForm = document.getElementById('post-form');
const postsContainer = document.getElementById('posts-container');
const darkModeToggle = document.getElementById('dark-mode-toggle');

// ==========================================
// 1. 다크 모드 테마 설정 (localStorage)
// ==========================================
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('bg-gray-900', 'text-white', 'dark');
    document.body.classList.remove('bg-gray-100', 'text-gray-900');
}

darkModeToggle.addEventListener('click', () => {
    if (document.body.classList.contains('dark')) {
        document.body.classList.remove('bg-gray-900', 'text-white', 'dark');
        document.body.classList.add('bg-gray-100', 'text-gray-900');
        localStorage.setItem('theme', 'light');
    } else {
        document.body.classList.add('bg-gray-900', 'text-white', 'dark');
        document.body.classList.remove('bg-gray-100', 'text-gray-900');
        localStorage.setItem('theme', 'dark');
    }
});

// ==========================================
// 2. 게시글 및 댓글 불러오기 (화면 갱신)
// ==========================================
async function loadPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`);
        const posts = await response.json();
        
        postsContainer.innerHTML = '';

        if (posts.length === 0) {
            postsContainer.innerHTML = '<p class="text-gray-500 text-center">아직 등록된 게시글이 없습니다.</p>';
            return;
        }

        // 비동기 처리를 위해 for...of 문을 사용하여 게시글을 순차적으로 그립니다.
        for (const post of posts) {
            const postElement = document.createElement('div');
            postElement.className = 'bg-white text-gray-900 p-6 rounded-xl shadow-md space-y-4';
            
            const imageHtml = post.imageUrl ? `<img src="${post.imageUrl}" class="w-full h-64 object-cover rounded-lg">` : '';

            // [추가] 해당 게시글의 댓글 가져오기
            const commentResponse = await fetch(`${API_URL}/posts/${post.id}/comments`);
            const comments = await commentResponse.json();
            
            // 댓글 목록 HTML 생성
            let commentsHtml = '';
            comments.forEach(comment => {
                commentsHtml += `
                    <div class="bg-gray-50 p-2 rounded-lg text-sm border border-gray-100">
                        <span class="font-semibold text-blue-600">👤 ${comment.author}</span>
                        <span class="text-gray-700 ml-2">${comment.content}</span>
                    </div>
                `;
            });

            // 게시글 내용과 하단 댓글 섹션 결합
            postElement.innerHTML = `
                <div class="flex justify-between items-center border-b pb-2">
                    <span class="font-bold text-lg">👤 ${post.author}</span>
                    <span class="text-xs text-gray-400">${new Date(post.createdAt).toLocaleString()}</span>
                </div>
                <p class="text-gray-700 whitespace-pre-wrap">${post.content}</p>
                ${imageHtml}
                
                <div class="border-t pt-4 space-y-2 bg-gray-50/50 p-3 rounded-lg">
                    <h3 class="text-sm font-semibold text-gray-500 mb-2">댓글 (${comments.length})</h3>
                    <div class="space-y-1.5">${commentsHtml || '<p class="text-xs text-gray-400 py-1">첫 댓글을 남겨보세요!</p>'}</div>
                    
                    <form onsubmit="addComment(event, ${post.id})" class="flex gap-2 mt-3">
                        <input type="text" id="comment-author-${post.id}" placeholder="이름" required class="w-20 p-1.5 text-xs border rounded-lg bg-white text-gray-900">
                        <input type="text" id="comment-content-${post.id}" placeholder="따뜻한 한마디를 남겨주세요" required class="flex-1 p-1.5 text-xs border rounded-lg bg-white text-gray-900">
                        <button type="submit" class="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700">등록</button>
                    </form>
                </div>
            `;
            postsContainer.appendChild(postElement);
        }
    } catch (error) {
        console.error('피드를 불러오는 중 오류 발생:', error);
    }
}

// ==========================================
// 3. 댓글 등록 함수 (HTML 폼에서 호출됨)
// ==========================================
window.addComment = async function(e, postId) {
    e.preventDefault(); // 페이지 새로고침 방지

    const authorInput = document.getElementById(`comment-author-${postId}`);
    const contentInput = document.getElementById(`comment-content-${postId}`);

    try {
        const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                author: authorInput.value,
                content: contentInput.value
            })
        });

        if (response.ok) {
            loadPosts(); // 댓글 등록 완료 후 화면 새로고침
        } else {
            alert('댓글 등록에 실패했습니다.');
        }
    } catch (error) {
        console.error('댓글 등록 중 오류 발생:', error);
    }
};

// ==========================================
// 4. 게시글 등록 이벤트
// ==========================================
postForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const author = document.getElementById('author').value;
    const content = document.getElementById('content').value;
    const imageFile = document.getElementById('image').files[0];

    const formData = new FormData();
    formData.append('author', author);
    formData.append('content', content);
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            postForm.reset();
            loadPosts();
        } else {
            alert('게시글 등록에 실패했습니다.');
        }
    } catch (error) {
        console.error('게시글 등록 중 오류 발생:', error);
    }
});

// 초기 로드
loadPosts();