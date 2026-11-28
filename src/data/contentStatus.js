/**
 * Content status manifest - internal development metadata only.
 *
 * Purpose:
 * Tracks which public content still requires official client confirmation.
 *
 * Why it exists:
 * Prevents developers from accidentally replacing missing information with
 * guessed values (no invented WhatsApp numbers, social URLs, logos, origin
 * stories, achievements, or official wording) and gives the project a
 * single, auditable handoff list.
 *
 * Rules:
 * - Never import this file from any component. It is unreferenced on
 *   purpose, so it never reaches the production bundle.
 * - Statuses: CLIENT_REQUIRED (supplied by the initiative only),
 *   PROVISIONAL (current website wording, awaiting official ratification),
 *   NONE_PROVIDED (nothing exists yet and nothing may be invented).
 *
 * Replacement workflow when the client supplies an item:
 * update the file named by `replaceAt` -> UI reflects it automatically ->
 * rebuild -> review. No component rewrite should be needed.
 */
export const contentStatus = {
  whatsappCommunityUrl: 'PROVIDED',
  logo: 'PROVIDED',
  facebookUrl: 'CLIENT_REQUIRED',
  instagramUrl: 'CLIENT_REQUIRED',
  contactEmail: 'CLIENT_REQUIRED',
  contactPhone: 'CLIENT_REQUIRED',
  originStory: 'CLIENT_REQUIRED',
  vision: 'PROVISIONAL',
  mission: 'PROVISIONAL',
  goals: 'PROVISIONAL',
  whatWeDo: 'PROVISIONAL',
  tagline: 'PROVISIONAL',
  officeDetails: 'PROVIDED',
  footerDesign: 'PROVISIONAL',
  legalPages: 'PROVISIONAL',
  achievements: 'NONE_PROVIDED',
  galleryAlbums: 'NONE_PROVIDED',
  challengeWeek1: 'NONE_PROVIDED',
  domain: 'CLIENT_REQUIRED',
  englishName: 'CLIENT_REQUIRED',
}