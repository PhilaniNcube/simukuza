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

export type StaffInviteEmailProps = {
  invitedByName?: string | null;
  url: string;
  expiresInDays?: number;
};

export default function StaffInviteEmail({
  invitedByName,
  url,
  expiresInDays = 7,
}: StaffInviteEmailProps) {
  const inviter = invitedByName?.trim() || "The Simukuza Owner";

  return (
    <Html lang="en">
      <Head />
      <Preview>You&apos;re invited to join Simukuza Staff</Preview>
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
            Join the Simukuza Staff Portal
          </Heading>
          <Text
            style={{ fontSize: "16px", lineHeight: "24px", margin: "0 0 12px" }}
          >
            Hello,
          </Text>
          <Text
            style={{ fontSize: "16px", lineHeight: "24px", margin: "0 0 12px" }}
          >
            {inviter} has invited you to join Simukuza as a{" "}
            <strong>Staff</strong> member. You will be able to review individual
            seller listings, verify dealerships, manage car makes, and support
            users on the platform.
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
              Accept Staff Invitation
            </Button>
          </Section>
          <Text
            style={{ fontSize: "14px", lineHeight: "22px", margin: "0 0 8px" }}
          >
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
            This invitation link expires in {expiresInDays} days and can only be
            used once. If you weren&apos;t expecting this invitation, you can
            safely ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
