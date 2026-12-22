import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90: 케이스 화면 캡처용 (작은 글자가 뭉개지지 않게). 75: 그 밖의 그림 (기본값)
    qualities: [75, 90],
  },
};

export default nextConfig;
