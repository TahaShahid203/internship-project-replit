# AI PDF Editor

## Overview

An intelligent PDF processing application that combines AI-powered document editing with a modern web interface. The system allows users to upload PDF documents and apply sophisticated editing instructions using natural language prompts. The application leverages Google's Gemini AI to parse editing instructions and simulate document modifications like text replacement, highlighting, and content humanization to avoid AI detection.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Component Structure**: Modular component architecture with separation between UI components, pages, and business logic components

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with file upload capabilities using Multer
- **Database Integration**: Drizzle ORM configured for PostgreSQL with Neon Database
- **Development Environment**: Integrated Vite development server with HMR support

### Data Storage Solutions
- **Database**: PostgreSQL via Neon Database serverless connection
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Schema**: Includes user management and PDF processing job tracking with status management
- **File Storage**: Local file system for uploaded PDFs with configurable upload limits

### Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not fully implemented
- **Planned Features**: Session-based authentication with user management capabilities

### External Service Integrations
- **AI Processing**: Google Gemini AI for natural language processing and instruction parsing
- **PDF Processing**: Mock implementation with extensible architecture for real PDF manipulation libraries
- **File Upload**: Multer middleware for handling multipart form data with file validation

## External Dependencies

### Core Framework Dependencies
- **@google/genai**: Google Gemini AI SDK for natural language processing
- **express**: Web application framework for Node.js
- **drizzle-orm**: TypeScript ORM for database operations
- **@neondatabase/serverless**: Neon Database driver for PostgreSQL

### Frontend Dependencies
- **react**: Core React library for UI components
- **@tanstack/react-query**: Data fetching and state management
- **wouter**: Lightweight routing for React applications
- **@radix-ui/***: Comprehensive UI component library
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for building component variants

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **drizzle-kit**: Database migration and introspection tools
- **esbuild**: JavaScript bundler for production builds

### Database and Storage
- **PostgreSQL**: Primary database via Neon Database
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

### File Processing
- **multer**: Middleware for handling file uploads
- **PDF Processing**: Currently mocked, designed for integration with PyMuPDF or similar libraries