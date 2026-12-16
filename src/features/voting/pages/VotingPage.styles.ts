import styled from "styled-components";

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 920px;
`;

export const Total = styled.section`
  padding: 32px 20px;
  border-radius: 20px;
  background: ${({ theme }) => theme.gradients.panel};
  color: ${({ theme }) => theme.colors.primary.foreground};
  text-align: center;
`;

export const TotalLabel = styled.p`
  margin: 0;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

export const TotalValue = styled.p`
  margin: 8px 0 0;
  font-size: clamp(2.5rem, 2rem + 3vw, 4rem);
  font-weight: 800;
  line-height: 1;
`;

export const LinkBox = styled.p`
  margin: 0 0 16px;
  padding: 12px 14px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
  user-select: all;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const Muted = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted.foreground};
`;
