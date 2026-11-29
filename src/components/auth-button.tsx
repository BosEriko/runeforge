"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DownOutlined, ExportOutlined, GithubOutlined, LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Dropdown, Flex, Skeleton } from "antd";
import { getGithubUsername } from "@/app/actions";
import { useAuth } from "./auth-provider";

export function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth();
  const { message } = App.useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<{ uid: string; username: string | null } | null>(null);
  const username = user && account?.uid === user.uid ? account.username : null;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    user
      .getIdToken()
      .then(getGithubUsername)
      .then((name) => {
        if (!cancelled) setAccount({ uid: user.uid, username: name });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) return <Skeleton.Button active style={{ width: 96 }} />;

  if (!user) {
    return (
      <Button type="primary" icon={<GithubOutlined />} onClick={() => signIn().catch((err) => message.error(err.message))}>
        Sign in
      </Button>
    );
  }

  const name = user.displayName ?? username ?? "Signed in";

  function go(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      popupRender={() => (
        <div className="account-menu">
          <Flex align="center" gap={12} style={{ padding: "14px 14px 12px" }}>
            <Avatar src={user.photoURL ?? undefined} icon={<GithubOutlined />} size={40} style={{ flex: "none" }} />
            <Flex vertical style={{ minWidth: 0 }}>
              <span className="account-menu-name">{name}</span>
              {username && <span className="account-menu-handle">@{username}</span>}
            </Flex>
          </Flex>
          <div className="account-menu-divider" />
          <div style={{ padding: 6 }}>
            {username && (
              <>
                <button type="button" className="account-menu-item" onClick={() => go(() => router.push(`/users/${username}`))}>
                  <UserOutlined /> Your profile
                </button>
                <a
                  className="account-menu-item"
                  href={`https://github.com/${username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                >
                  <GithubOutlined /> GitHub
                  <ExportOutlined style={{ marginLeft: "auto", fontSize: 11, opacity: 0.6 }} />
                </a>
              </>
            )}
          </div>
          <div className="account-menu-divider" />
          <div style={{ padding: 6 }}>
            <button type="button" className="account-menu-item" onClick={() => go(() => signOut())}>
              <LogoutOutlined /> Sign out
            </button>
          </div>
        </div>
      )}
    >
      <button type="button" className="account-trigger" aria-label="Account menu" aria-expanded={open}>
        <Avatar src={user.photoURL ?? undefined} icon={<GithubOutlined />} size={30} />
        <DownOutlined style={{ fontSize: 10 }} />
      </button>
    </Dropdown>
  );
}
