"use client";

import { GithubOutlined, LogoutOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Dropdown, Skeleton } from "antd";
import { useAuth } from "./auth-provider";

export function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth();
  const { message } = App.useApp();

  if (loading) return <Skeleton.Button active style={{ width: 96 }} />;

  if (!user) {
    return (
      <Button type="primary" icon={<GithubOutlined />} onClick={() => signIn().catch((err) => message.error(err.message))}>
        Sign in
      </Button>
    );
  }

  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        items: [
          { key: "name", label: user.displayName ?? "Signed in", disabled: true },
          { type: "divider" },
          { key: "signout", label: "Sign out", icon: <LogoutOutlined />, onClick: () => signOut() },
        ],
      }}
    >
      <Button type="text" shape="circle" aria-label="Account" style={{ padding: 0 }}>
        <Avatar src={user.photoURL ?? undefined} icon={<GithubOutlined />} size={32} />
      </Button>
    </Dropdown>
  );
}
