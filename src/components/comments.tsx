"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeleteOutlined, FlagOutlined, GithubOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Flex, Input, Popconfirm, Tooltip } from "antd";
import { addComment, deleteComment, reportComment } from "@/app/social-actions";
import type { Comment } from "@/lib/types";
import { useAuth } from "./auth-provider";
import { timeAgo } from "./challenge-style";
import { usePalette } from "./theme-provider";

function CommentRow({ comment, canDelete, canReport }: { comment: Comment; canDelete: boolean; canReport: boolean }) {
  const { user } = useAuth();
  const router = useRouter();
  const { message } = App.useApp();
  const palette = usePalette();
  const [pending, startTransition] = useTransition();
  const [now] = useState(() => new Date().toISOString());

  function act(kind: "delete" | "report") {
    if (!user) return;
    startTransition(async () => {
      const token = await user.getIdToken();
      const result = kind === "delete" ? await deleteComment(token, comment.id) : await reportComment(token, comment.id);
      if (!result.ok) return void message.error(result.error);
      message.success(kind === "delete" ? "Comment removed" : "Thanks. We'll hide it if others agree.");
      router.refresh();
    });
  }

  return (
    <Flex gap={10} align="flex-start">
      <Link href={`/users/${comment.githubUsername}`} style={{ flex: "none" }} aria-label={`${comment.githubUsername}'s profile`}>
        <Avatar src={comment.photoURL ?? `https://github.com/${comment.githubUsername}.png?size=48`} icon={<GithubOutlined />} size={26} />
      </Link>
      <Flex vertical gap={2} style={{ flex: 1, minWidth: 0 }}>
        <Flex align="baseline" gap={8} wrap style={{ fontSize: 12 }}>
          <Link href={`/users/${comment.githubUsername}`} className="gh-link" style={{ fontWeight: 600, color: palette.fg }}>
            @{comment.githubUsername}
          </Link>
          <span style={{ color: palette.fgMuted }}>{timeAgo(comment.createdAt, now)}</span>
        </Flex>
        <span style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{comment.body}</span>
      </Flex>
      {(canDelete || canReport) && (
        <Flex style={{ flex: "none" }}>
          {canDelete && (
            <Popconfirm title="Remove this comment?" okText="Remove" okButtonProps={{ danger: true }} onConfirm={() => act("delete")}>
              <Button type="text" size="small" icon={<DeleteOutlined />} loading={pending} aria-label="Remove comment" />
            </Popconfirm>
          )}
          {canReport && (
            <Popconfirm title="Report this comment?" description="It's hidden once several people report it." okText="Report" onConfirm={() => act("report")}>
              <Tooltip title="Report">
                <Button type="text" size="small" icon={<FlagOutlined />} loading={pending} aria-label="Report comment" />
              </Tooltip>
            </Popconfirm>
          )}
        </Flex>
      )}
    </Flex>
  );
}

export function CommentThread({ submissionId, ownerUid, comments }: { submissionId: string; ownerUid: string; comments: Comment[] }) {
  const { user, signIn } = useAuth();
  const router = useRouter();
  const { message } = App.useApp();
  const palette = usePalette();
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();

  function post() {
    if (!user) return;
    startTransition(async () => {
      const result = await addComment(await user.getIdToken(), submissionId, body);
      if (!result.ok) return void message.error(result.error);
      setBody("");
      router.refresh();
    });
  }

  return (
    <Flex vertical gap={12} style={{ padding: "12px 12px 4px", borderRadius: 12, background: palette.canvasSubtle }}>
      {comments.length === 0 && <span style={{ fontSize: 13, color: palette.fgMuted }}>No comments yet. What would you change?</span>}
      {comments.map((comment) => (
        <CommentRow
          key={comment.id}
          comment={comment}
          canDelete={Boolean(user && (user.uid === comment.uid || user.uid === ownerUid))}
          canReport={Boolean(user && user.uid !== comment.uid)}
        />
      ))}
      {user ? (
        <Flex vertical gap={8} style={{ paddingBottom: 8 }}>
          <Input.TextArea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Leave a review or a question"
            autoSize={{ minRows: 2, maxRows: 6 }}
            maxLength={1000}
          />
          <Button type="primary" size="small" onClick={post} loading={pending} disabled={!body.trim()} style={{ alignSelf: "flex-end" }}>
            Comment
          </Button>
        </Flex>
      ) : (
        <Button size="small" icon={<GithubOutlined />} onClick={() => signIn().catch((err) => message.error(err.message))} style={{ alignSelf: "flex-start", marginBottom: 8 }}>
          Sign in to comment
        </Button>
      )}
    </Flex>
  );
}
