# MCP Resource Server

MCP Server cung cấp **Resources** (static & dynamic) cho AI.

## Cài đặt
```bash
npm install
```

## Chạy (Mở MCP Inspector)
```bash
npx @modelcontextprotocol/inspector npx ts-node resource-server.ts
```

## Resources
- `system://info` - Thông tin hệ thống (static)
- `users://{userId}/profile` - Profile user theo ID (dynamic)