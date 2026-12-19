import { STAGE_PAYMENT_LINK } from "@/lib/stagePayment";
import { areStageRegistrationsClosed, STAGE_PATH } from "@/lib/teacherOffers";

export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      "Cache-Control": "private, no-store",
      Location: areStageRegistrationsClosed() ? `${STAGE_PATH}#offre` : STAGE_PAYMENT_LINK,
    },
  });
}
