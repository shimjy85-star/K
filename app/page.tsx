// 메인 화면의 원본은 요청하신 루트 page.tsx에서 유지합니다.
export { default } from "../page";
export const metadata = {
  ...(process.env.SITE_URL && { alternates: { canonical: new URL("/", process.env.SITE_URL).href } }),
  ...(process.env.NAVER_SITE_VERIFICATION && { verification: { other: { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION } } }),
};
