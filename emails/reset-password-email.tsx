import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "react-email";

export type ResetPasswordEmailProps = {
  name?: string | null;
  url: string;
};

export default function ResetPasswordEmail({
  name,
  url,
}: ResetPasswordEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Reset your Simukuza password</Preview>
      <Body
        style={{
          backgroundColor: "#f4f4f5",
          color: "#18181b",
          fontFamily:
            "Arial, Helvetica, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          margin: 0,
          padding: "24px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e4e4e7",
            borderRadius: "8px",
            margin: "0 auto",
            maxWidth: "560px",
            padding: "32px",
          }}
        >
          <Heading
            style={{
              color: "#18181b",
              fontSize: "24px",
              fontWeight: 700,
              margin: "0 0 16px",
            }}
          >
            Reset your password
          </Heading>
          <Text style={{ fontSize: "16px", lineHeight: "24px", margin: "0 0 12px" }}>
            Hi {name?.trim() || "there"},
          </Text>
          <Text style={{ fontSize: "16px", lineHeight: "24px", margin: "0 0 12px" }}>
            We received a request to reset your Simukuza password. Click the
            button below to choose a new password.
          </Text>
          <Section style={{ margin: "28px 0", textAlign: "center" }}>
            <Button
              href={url}
              style={{
                backgroundColor: "#e6007e",
                borderRadius: "6px",
                color: "#ffffff",
                display: "inline-block",
                fontSize: "16px",
                fontWeight: 600,
                padding: "12px 20px",
                textDecoration: "none",
              }}
            >
              Reset password
            </Button>
          </Section>
          <Text style={{ fontSize: "14px", lineHeight: "22px", margin: "0 0 8px" }}>
            If the button doesn&apos;t work, copy and paste this link into your
            browser:
          </Text>
          <Link
            href={url}
            style={{
              color: "#e6007e",
              fontSize: "14px",
              lineHeight: "22px",
              wordBreak: "break-all",
            }}
          >
            {url}
          </Link>
          <Hr
            style={{
              border: "none",
              borderTop: "1px solid #e4e4e7",
              margin: "24px 0 16px",
            }}
          />
          <Text
            style={{
              color: "#71717a",
              fontSize: "12px",
              lineHeight: "18px",
              margin: 0,
            }}
          >
            If you didn&apos;t request this, you can safely ignore this email.
            This link will expire soon for your security.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
