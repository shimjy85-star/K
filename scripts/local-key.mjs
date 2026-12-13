import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

try {
  writeFileSync(".dev.vars", "ADMIN_TOKEN=" + randomBytes(32).toString("hex") + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  console.log("개발용 관리자 키를 .dev.vars에 생성했습니다.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}
