"use client";

import { Button, Result } from "antd";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle="We couldn't load this page."
      extra={
        <Button type="primary" onClick={reset}>
          Try again
        </Button>
      }
    />
  );
}
