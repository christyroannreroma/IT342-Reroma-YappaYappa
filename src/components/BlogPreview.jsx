import React from 'react';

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
      <style>{`
        .blog-preview {
          padding: 80px 5%;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        .section-title {
          font-size: 2.5rem;
          margin-bottom: 40px;
          color: var(--accent);
          text-align: left;
        }
        .blog-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }
        .blog-card {
          padding: 30px;
          border-radius: 24px;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          gap: 15px;
          text-align: left;
        }
        .blog-card:hover {
          transform: translateY(-10px);
          background: rgba(255, 255, 255, 0.6);
        }
        .card-category {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--primary);
          letter-spacing: 1px;
        }
        .card-title {
          font-size: 1.5rem;
          color: var(--text-main);
          line-height: 1.2;
        }
        .card-footer {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          color: var(--text-light);
        }
      `}</style>
    </section>
  );
};

export default BlogPreview;
