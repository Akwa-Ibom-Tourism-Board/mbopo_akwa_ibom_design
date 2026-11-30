import styled from "styled-components";
import { media } from "@/theme";

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 920px;
`;

export const Hero = styled.section<{ $muted?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px 20px;
  border-radius: 20px;
  background: ${({ theme, $muted }) =>
    $muted ? theme.colors.primary.DEFAULT : theme.gradients.panel};
  color: ${({ theme }) => theme.colors.primary.foreground};
  overflow: hidden;

  ${media.md} {
    flex-direction: row;
    align-items: flex-start;
    gap: 20px;
    padding: 32px;
  }
`;

export const HeroIcon = styled.div`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.secondary.DEFAULT};
  color: ${({ theme }) => theme.colors.secondary.foreground};
`;

export const HeroEyebrow = styled.p`
  margin: 0 0 4px;
  color: ${({ theme }) => theme.colors.secondary.DEFAULT};
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

export const HeroTitle = styled.h2`
  margin: 0 0 8px;
  font-size: clamp(1.375rem, 1.1rem + 1.2vw, 1.875rem);
  line-height: 1.2;
`;

export const HeroText = styled.p`
  margin: 0;
  max-width: 60ch;
  font-size: 1rem;
  line-height: 1.6;
  opacity: 0.9;
`;

export const GroupPill = styled.p`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 16px 0 0;
  padding: 10px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 1rem;

  strong {
    font-size: 1.0625rem;
  }
`;

export const RefBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
  border: 2px dashed ${({ theme }) => theme.colors.secondary.DEFAULT};
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.card};
`;

export const RefLabel = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted.foreground};
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

export const RefCode = styled.p`
  margin: 4px 0;
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: clamp(1.25rem, 1rem + 1.2vw, 1.75rem);
  font-weight: 800;
  letter-spacing: 0.06em;
  overflow-wrap: anywhere;
`;

export const Grid = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
  margin: 0;
`;

export const Item = styled.div<{ $wide?: boolean }>`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 8px;
  row-gap: 2px;
  grid-column: ${({ $wide }) => ($wide ? "1 / -1" : "auto")};
  min-width: 0;

  dt,
  dd {
    grid-column: 2;
  }
`;

export const ItemIcon = styled.span`
  grid-row: 1 / span 2;
  grid-column: 1;
  margin-top: 2px;
  color: ${({ theme }) => theme.colors.secondary.DEFAULT};
`;

export const ItemLabel = styled.dt`
  color: ${({ theme }) => theme.colors.muted.foreground};
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

export const ItemValue = styled.dd`
  margin: 0;
  color: ${({ theme }) => theme.colors.foreground};
  font-size: 1rem;
  font-weight: 600;
  overflow-wrap: anywhere;
`;

export const Steps = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding-left: 20px;
  font-size: 1rem;
  line-height: 1.55;
`;

export const Muted = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted.foreground};
  font-size: 0.875rem;
`;
