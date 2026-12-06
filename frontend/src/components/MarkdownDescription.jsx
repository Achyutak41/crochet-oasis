
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MarkdownDescription({ content }) {
  if (!content || !content.trim()) {
    return null;
  }

  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownDescription;
