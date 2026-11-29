"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { DeleteOutlined, EditOutlined, GithubOutlined, TeamOutlined } from "@ant-design/icons";
import { Alert, App, AutoComplete, Avatar, Button, Flex, Form, Input, Modal, Popconfirm, Typography } from "antd";
import { createSubmission, deleteSubmission, updateSubmission } from "@/app/actions";
import type { ActionResult, Submission } from "@/lib/types";
import { useAuth } from "./auth-provider";
import { ColorCard } from "./color-card";
import { formatDate } from "./challenge-style";
import { usePalette } from "./theme-provider";
import { useRecentRepos, type RecentRepo } from "./use-recent-repos";
import { useTerms } from "./vocabulary-provider";

const { Text, Paragraph } = Typography;

interface SubmissionInput {
  repoUrl: string;
  description: string;
}

function pickDefaultRepo(repos: RecentRepo[], suggestedNames: string[], submitted: Set<string>) {
  const available = repos.filter((repo) => !submitted.has(repo.fullName.toLowerCase()));
  const suggested = new Set(suggestedNames.map((name) => name.toLowerCase()));
  return available.find((repo) => suggested.has(repo.name.toLowerCase())) ?? available[0] ?? null;
}

function SubmissionForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  recentRepos,
  suggestedNames,
  submitted,
}: {
  initial?: SubmissionInput;
  submitLabel: string;
  onSubmit: (input: SubmissionInput) => Promise<ActionResult>;
  onCancel?: () => void;
  recentRepos?: RecentRepo[] | null;
  suggestedNames?: string[];
  submitted?: Set<string>;
}) {
  const [form] = Form.useForm<SubmissionInput>();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const palette = usePalette();
  const terms = useTerms();
  const prefilled = useRef(false);

  useEffect(() => {
    if (!recentRepos || !suggestedNames || prefilled.current || form.getFieldValue("repoUrl")) return;
    prefilled.current = true;
    const repo = pickDefaultRepo(recentRepos, suggestedNames, submitted ?? new Set());
    if (repo) form.setFieldsValue({ repoUrl: repo.url, description: form.getFieldValue("description") || repo.description });
  }, [recentRepos, suggestedNames, submitted, form]);

  function chooseRepo(url: string) {
    const repo = recentRepos?.find((r) => r.url === url);
    if (!repo) return;
    form.setFieldsValue({ repoUrl: repo.url, description: repo.description || form.getFieldValue("description") });
  }

  function handleFinish(values: SubmissionInput) {
    setError(null);
    startTransition(async () => {
      const result = await onSubmit({ repoUrl: values.repoUrl, description: values.description ?? "" });
      if (!result.ok) setError(result.error);
      else if (!initial) form.resetFields();
    });
  }

  return (
    <Form form={form} layout="vertical" initialValues={initial} onFinish={handleFinish} requiredMark={false}>
      <Form.Item
        name="repoUrl"
        label="GitHub repository"
        rules={[{ required: true, message: "Enter your repository URL" }]}
        extra={recentRepos && recentRepos.length > 0 ? "Paste any repository URL, or pick one of your recent repositories." : undefined}
        style={{ marginBottom: 12 }}
      >
        <AutoComplete
          options={(recentRepos ?? []).map((repo) => {
            const taken = submitted?.has(repo.fullName.toLowerCase()) ?? false;
            return {
              value: repo.url,
              disabled: taken,
              label: (
                <Flex justify="space-between" gap={12}>
                  <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis" }}>{repo.fullName}</span>
                  <span style={{ fontSize: 12, color: palette.fgMuted, whiteSpace: "nowrap" }}>
                    {taken
                      ? terms.alreadySubmitted
                      : `${suggestedNames?.some((name) => name.toLowerCase() === repo.name.toLowerCase()) ? "Suggested name · " : ""}Created ${formatDate(repo.createdAt)}`}
                  </span>
                </Flex>
              ),
            };
          })}
          onSelect={chooseRepo}
        >
          <Input prefix={<GithubOutlined />} placeholder="https://github.com/you/your-repo" autoComplete="off" />
        </AutoComplete>
      </Form.Item>
      <Form.Item name="description" label={terms.descriptionLabel} style={{ marginBottom: 12 }}>
        <Input.TextArea rows={3} maxLength={500} showCount placeholder="What did you build?" />
      </Form.Item>
      {error && <Alert type="error" title={error} showIcon style={{ marginBottom: 12 }} />}
      <Flex gap={8}>
        <Button type="primary" htmlType="submit" loading={pending}>
          {submitLabel}
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </Flex>
    </Form>
  );
}

function SubmissionCard({ submission, isOwner }: { submission: Submission; isOwner: boolean }) {
  const { user } = useAuth();
  const router = useRouter();
  const { message } = App.useApp();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const palette = usePalette();
  const terms = useTerms();
  const repoName = submission.repoFullName.split("/").pop() ?? submission.repoFullName;

  async function withToken(fn: (token: string) => Promise<ActionResult>): Promise<ActionResult> {
    if (!user) return { ok: false, error: "Please sign in." };
    const result = await fn(await user.getIdToken());
    if (result.ok) router.refresh();
    return result;
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await withToken((token) => deleteSubmission(token, submission.id));
      if (result.ok) message.success(terms.removedToast);
      else message.error(result.error);
    });
  }

  return (
    <div className="box-row" style={{ padding: "14px 0" }}>
      <Flex vertical gap={8}>
        <Flex align="center" gap={12}>
          <NextLink href={`/u/${submission.githubUsername}`} aria-label={`${submission.githubUsername}'s profile`} style={{ flex: "none" }}>
            <Avatar src={submission.photoURL ?? `https://github.com/${submission.githubUsername}.png?size=96`} icon={<GithubOutlined />} size={40} />
          </NextLink>
          <Flex vertical style={{ minWidth: 0, flex: 1 }}>
            <a
              href={submission.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-link"
              title={submission.repoFullName}
              style={{ fontWeight: 600, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
            >
              {repoName}
            </a>
            <NextLink href={`/u/${submission.githubUsername}`} className="gh-link" style={{ fontSize: 13, color: palette.fgMuted }}>
              @{submission.githubUsername}
            </NextLink>
          </Flex>
          {isOwner && (
            <Flex gap={2} style={{ flex: "none" }}>
              <Button type="text" size="small" icon={<EditOutlined />} aria-label="Edit" onClick={() => setEditing(true)} />
              <Popconfirm
                title={`Remove ${submission.repoFullName}?`}
                okText="Remove"
                okButtonProps={{ danger: true }}
                onConfirm={handleDelete}
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} loading={pending} aria-label="Remove" />
              </Popconfirm>
            </Flex>
          )}
        </Flex>
        {submission.description && (
          <Paragraph
            style={{ margin: 0, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-line", color: palette.fgMuted }}
            ellipsis={{ rows: 2, expandable: "collapsible" }}
          >
            {submission.description}
          </Paragraph>
        )}
      </Flex>
      <Modal open={editing} title={terms.editTitle} footer={null} onCancel={() => setEditing(false)} destroyOnHidden>
        <div style={{ paddingTop: 8 }}>
          <SubmissionForm
            initial={{ repoUrl: submission.repoUrl, description: submission.description }}
            submitLabel="Save"
            onCancel={() => setEditing(false)}
            onSubmit={async (input) => {
              const result = await withToken((token) => updateSubmission(token, submission.id, input));
              if (result.ok) {
                setEditing(false);
                message.success(terms.updatedToast);
              }
              return result;
            }}
          />
        </div>
      </Modal>
    </div>
  );
}

function CountBadge({ count }: { count: number }) {
  const palette = usePalette();
  return (
    <span
      style={{
        padding: "0 8px",
        fontSize: 12,
        fontWeight: 600,
        lineHeight: "20px",
        borderRadius: "2em",
        color: palette.accent,
        background: palette.accentSubtle,
      }}
    >
      {count}
    </span>
  );
}

export function SubmitCard({
  challengeId,
  repoNames,
  submissions,
}: {
  challengeId: string;
  repoNames: string[];
  submissions: Submission[];
}) {
  const { user, loading, signIn } = useAuth();
  const recentRepos = useRecentRepos(user, repoNames);
  const submitted = useMemo(() => new Set(submissions.map((s) => s.repoFullName.toLowerCase())), [submissions]);
  const router = useRouter();
  const { message } = App.useApp();
  const palette = usePalette();
  const terms = useTerms();
  const [open, setOpen] = useState(false);

  function start() {
    if (user) return setOpen(true);
    signIn()
      .then(() => setOpen(true))
      .catch((err) => message.error(err.message));
  }

  return (
    <ColorCard
      color={palette.accent}
      icon={<GithubOutlined />}
      title={terms.submitCardTitle}
      padding={20}
    >
      <Flex vertical gap={14}>
        <Text style={{ fontSize: 14, color: palette.fgMuted }}>{terms.submitPrompt}</Text>
        <Button type="primary" block size="large" icon={<GithubOutlined />} loading={loading} onClick={start}>
          {user ? terms.submitButton : terms.signInToSubmit}
        </Button>
      </Flex>
      <Modal open={open && Boolean(user)} title={terms.submitModalTitle} footer={null} onCancel={() => setOpen(false)} destroyOnHidden>
        {user && (
          <div style={{ paddingTop: 8 }}>
            <SubmissionForm
              submitLabel={terms.submitAction}
              recentRepos={recentRepos}
              suggestedNames={repoNames}
              submitted={submitted}
              onCancel={() => setOpen(false)}
              onSubmit={async (input) => {
                const result = await createSubmission(await user.getIdToken(), challengeId, input);
                if (result.ok) {
                  setOpen(false);
                  router.refresh();
                  message.success(terms.submittedToast);
                }
                return result;
              }}
            />
          </div>
        )}
      </Modal>
    </ColorCard>
  );
}

export function SubmissionsSection({ submissions }: { submissions: Submission[] }) {
  const { user } = useAuth();
  const palette = usePalette();
  const terms = useTerms();

  return (
    <ColorCard
      color={palette.accent}
      icon={<TeamOutlined />}
      title={
        <Flex align="center" gap={10} component="span">
          <span>{terms.listTitle}</span>
          <CountBadge count={submissions.length} />
        </Flex>
      }
      padding="6px 20px"
    >
      {submissions.length === 0 ? (
        <div style={{ padding: "14px 0", textAlign: "center", fontSize: 14, color: palette.fgMuted }}>
          {terms.listEmpty}
        </div>
      ) : (
        submissions.map((submission) => (
          <SubmissionCard key={submission.id} submission={submission} isOwner={user?.uid === submission.uid} />
        ))
      )}
    </ColorCard>
  );
}
