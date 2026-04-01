import createMiddleware from "next-intl/middleware";
import { routing } from "./src/i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};


// https://serpapi.com/google-trends-api
// https://aws.amazon.com/fr/api-gateway/