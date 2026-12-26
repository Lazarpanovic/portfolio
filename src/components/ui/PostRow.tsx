import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";
import { BlogPost } from "../../data/blogs";

type PostRowProps = {
  post: BlogPost;
  index: number;
};

export default function PostRow({ post, index }: PostRowProps) {
  return (
    <li data-reveal="up" style={{ "--d": `${index * 80}ms` }}>
      <Link
        href={`/blog/${post.slug}`}
        className="card group grid gap-3 p-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8"
      >
        <h3 className="text-lg leading-snug transition-colors duration-300 group-hover:text-accent lg:col-span-5">
          {post.title}
        </h3>
        <div className="lg:col-span-6">
          <p className="text-sm text-muted">{post.excerpt}</p>
          <p className="mt-2 text-[13px] text-muted">
            {post.category}, {post.date}, {post.readingTime}
          </p>
        </div>
        <BsArrowUpRight
          aria-hidden="true"
          className="hidden justify-self-end text-lg text-muted transition duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent lg:block"
        />
      </Link>
    </li>
  );
}
