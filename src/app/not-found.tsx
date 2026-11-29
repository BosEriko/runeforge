import Link from "next/link";
import { Button, Result } from "antd";

export default function NotFound() {
  return (
    <Result
      status="404"
      title="Not found"
      subTitle="That challenge doesn't exist."
      extra={
        <Link href="/">
          <Button type="primary">Back to all challenges</Button>
        </Link>
      }
    />
  );
}
