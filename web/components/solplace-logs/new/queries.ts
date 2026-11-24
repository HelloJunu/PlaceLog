import { gql } from "@apollo/client";

export const CREATE_SOLPLACE_LOG = gql`
  mutation createSolplaceLog($createSolplaceLogInput: CreateSolplaceLogInput!) {
    createSolplaceLog(createSolplaceLogInput: $createSolplaceLogInput) {
      id
    }
  }
`;

export interface CreateSolplaceLogVariables {
  createSolplaceLogInput: {
    title: string;
    contents: string;
    images: string[];
    address?: string;
    lat?: number;
    lng?: number;
  };
}

export interface CreateSolplaceLogData {
  createSolplaceLog: { id: string };
}