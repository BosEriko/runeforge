"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DeleteOutlined, EditOutlined, GithubOutlined, TeamOutlined } from "@ant-design/icons";
import { Alert, App, Avatar, Badge, Button, Card, Col, Empty, Flex, Form, Input, Popconfirm, Row, Typography } from "antd";
import { createSubmission, deleteSubmission, updateSubmission } from "@/app/actions";
import type { ActionResult, Submission } from "@/lib/types";
import { useAuth } from "./auth-provider";

const { Title, Text, Paragraph, Link } = Typography;

interface SubmissionInput {
  repoUrl: string;
  description: string;
}

function SubmissionForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: SubmissionInput;
  submitLabel: string;
  onSubmit: (input: SubmissionInput) => Promise<ActionResult>;
  onCancel?: () => void;
}) {
  const [form] = Form.useForm<SubmissionInput>();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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
        style={{ marginBottom: 12 }}
      >
        <Input prefix={<GithubOutlined />} placeholder="https://github.com/you/your-repo" autoComplete="off" />
      </Form.Item>
      <Form.Item name="description" label="What did you build? (optional)" style={{ marginBottom: 12 }}>
        <Input.TextArea rows={3} maxLength={500} showCount />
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

  async function withToken(fn: (token: string) => Promise<ActionResult>): Promise<ActionResult> {
    if (!user) return { ok: false, error: "Please sign in." };
    const result = await fn(await user.getIdToken());
    if (result.ok) router.refresh();
    return result;
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await withToken((token) => deleteSubmission(token, submission.id));
      if (result.ok) message.success("Submission removed");
      else message.error(result.error);
    });
  }

  if (editing) {
    return (
      <Card>
        <SubmissionForm
          initial={{ repoUrl: submission.repoUrl, description: submission.description }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            const result = await withToken((token) => updateSubmission(token, submission.id, input));
            if (result.ok) {
              setEditing(false);
              message.success("Submission updated");
            }
            return result;
          }}
        />
      </Card>
    );
  }

  return (
    <Card
      hoverable
      style={{ height: "100%" }}
      actions={
        isOwner
          ? [
              <Button key="edit" type="text" size="small" icon={<EditOutlined />} onClick={() => setEditing(true)}>
                Edit
              </Button>,
              <Popconfirm
                key="delete"
                title={`Remove ${submission.repoFullName}?`}
                okText="Remove"
                okButtonProps={{ danger: true }}
                onConfirm={handleDelete}
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} loading={pending}>
                  Remove
                </Button>
              </Popconfirm>,
            ]
          : undefined
      }
    >
      <Flex gap={12} align="flex-start">
        <Avatar src={submission.photoURL ?? undefined} icon={<GithubOutlined />} size={44} />
        <Flex vertical gap={2} style={{ minWidth: 0, flex: 1 }}>
          <Link
            href={submission.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            strong
            ellipsis
            style={{ fontFamily: "var(--font-geist-mono)" }}
          >
            {submission.repoFullName}
          </Link>
          <Link href={`https://github.com/${submission.githubUsername}`} target="_blank" rel="noopener noreferrer" type="secondary" style={{ fontSize: 13 }}>
            @{submission.githubUsername}
          </Link>
          {submission.description && (
            <Paragraph style={{ margin: "6px 0 0", whiteSpace: "pre-line" }} ellipsis={{ rows: 4, expandable: "collapsible" }}>
              {submission.description}
            </Paragraph>
          )}
        </Flex>
      </Flex>
    </Card>
  );
}

export function Submissions({ challengeId, submissions }: { challengeId: string; submissions: Submission[] }) {
  const { user, loading, signIn } = useAuth();
  const router = useRouter();
  const { message } = App.useApp();

  return (
    <section id="submissions" style={{ scrollMarginTop: 80 }}>
      <Flex vertical gap={16}>
        <Flex align="center" gap={10}>
          <TeamOutlined style={{ fontSize: 20, color: "var(--ant-color-primary)" }} />
          <Title level={3} style={{ margin: 0 }}>
            Community submissions
          </Title>
          <Badge count={submissions.length} showZero color="var(--ant-color-primary)" />
        </Flex>

        <Card>
          {loading ? null : user ? (
            <SubmissionForm
              submitLabel="Submit repository"
              onSubmit={async (input) => {
                const result = await createSubmission(await user.getIdToken(), challengeId, input);
                if (result.ok) {
                  router.refresh();
                  message.success("Repository submitted");
                }
                return result;
              }}
            />
          ) : (
            <Flex align="center" justify="space-between" gap={12} wrap>
              <Text type="secondary">Built something for this challenge? Share your repository.</Text>
              <Button type="primary" icon={<GithubOutlined />} onClick={() => signIn().catch((err) => message.error(err.message))}>
                Sign in with GitHub to submit
              </Button>
            </Flex>
          )}
        </Card>

        {submissions.length === 0 ? (
          <Empty description="No submissions yet. Be the first." />
        ) : (
          <Row gutter={[16, 16]}>
            {submissions.map((submission) => (
              <Col key={submission.id} xs={24} md={12}>
                <SubmissionCard submission={submission} isOwner={user?.uid === submission.uid} />
              </Col>
            ))}
          </Row>
        )}
      </Flex>
    </section>
  );
}
