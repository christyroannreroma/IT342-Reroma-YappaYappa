import React from 'react';
import '../styles/Blog.css';

const BlogPreview = () => {
  const posts = [
    { id: 1, title: "Floating in Pink", author: "Yappa", category: "Style", date: "Apr 12, 2026" },
    { id: 2, title: "The Art of Bubbles", author: "Appa", category: "Design", date: "Apr 10, 2026" },
    { id: 3, title: "Glassmorphism 101", author: "Yappa", category: "Tech", date: "Apr 08, 2026" },
  ];

  return (
    <section className="blog-preview">
      <h2 className="section-title">Latest Thoughts</h2>
      <div className="blog-grid">
        {posts.map(post => (
          <div key={post.id} className="blog-card glass">
            <div className="card-category">{post.category}</div>
            <h3 className="card-title">{post.title}</h3>
            <div className="card-footer">
              <span>{post.author}</span>
              <span>{post.date}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BlogPreview;
