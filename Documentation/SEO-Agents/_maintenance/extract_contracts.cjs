'use strict';
// Documentation maintenance only: parse already-exposed declarations. No servers started.
const fs=require('fs'),path=require('path');
const ts=require('D:/IT MART24/System_Programs/itmart24_admin/backend/node_modules/typescript');
const dir=__dirname, raw=JSON.parse(fs.readFileSync(path.join(dir,'EXPOSED_TOOL_DEFINITIONS.json'),'utf8'));
function schema(n){
 if(!n)return {};
 if(ts.isParenthesizedTypeNode(n))return schema(n.type);
 if(n.kind===ts.SyntaxKind.StringKeyword)return {type:'string'};
 if(n.kind===ts.SyntaxKind.NumberKeyword)return {type:'number'};
 if(n.kind===ts.SyntaxKind.BooleanKeyword)return {type:'boolean'};
 if([ts.SyntaxKind.AnyKeyword,ts.SyntaxKind.UnknownKeyword].includes(n.kind))return {};
 if(ts.isLiteralTypeNode(n)){if(n.literal.kind===ts.SyntaxKind.NullKeyword)return {type:'null'};const v=n.literal.kind===ts.SyntaxKind.TrueKeyword?true:n.literal.kind===ts.SyntaxKind.FalseKeyword?false:ts.isNumericLiteral(n.literal)?Number(n.literal.text):n.literal.text;return {const:v,type:typeof v};}
 if(ts.isUnionTypeNode(n)){const x=n.types.map(schema);if(x.every(v=>'const'in v)&&new Set(x.map(v=>v.type)).size===1)return {type:x[0].type,enum:x.map(v=>v.const)};return {anyOf:x};}
 if(ts.isArrayTypeNode(n))return {type:'array',items:schema(n.elementType)};
 if(ts.isTypeReferenceNode(n)){const name=n.typeName.getText();if(name==='Array')return {type:'array',items:schema(n.typeArguments[0])};if(name==='Record')return {type:'object',additionalProperties:schema(n.typeArguments[1])};return {'x-typescript-type':n.getText()};}
 if(ts.isTypeLiteralNode(n)){const properties={},required=[];let extra;
 for(const m of n.members){if(ts.isPropertySignature(m)){const key=m.name.text||m.name.getText();properties[key]=schema(m.type);if(!m.questionToken)required.push(key);const comments=ts.getLeadingCommentRanges(m.getSourceFile().text,m.pos)||[];const d=comments.map(c=>m.getSourceFile().text.slice(c.pos,c.end).replace(/^\/\/?\*?|\*\/$/g,'').trim()).join(' ');if(d)properties[key].description=d;}else if(ts.isIndexSignatureDeclaration(m))extra=schema(m.type);}
 const s={type:'object',properties};if(required.length)s.required=required;if(extra)s.additionalProperties=extra;return s;}
 throw Error('Unsupported schema node '+n.getText());
}
const results=[];
for(const tool of raw.tools){const match=tool.description.match(/```ts\s*([\s\S]*?)```/);if(!match)throw Error(tool.name+' lacks exposed declaration');const file=ts.createSourceFile('declaration.ts',match[1],ts.ScriptTarget.Latest,true);let method;
 function visit(n){if(ts.isMethodSignature(n)&&n.name.getText()===tool.name)method=n;ts.forEachChild(n,visit);}visit(file);if(!method)throw Error(tool.name+' method absent');
 const ret=method.type;let output=null;if(ts.isTypeReferenceNode(ret)&&ret.typeArguments?.[0]){const call=ret.typeArguments[0];if(ts.isTypeReferenceNode(call)&&call.typeArguments?.[0])output=schema(call.typeArguments[0]);}
 results.push({name:tool.name,serverId:tool.name.split('__')[1],toolName:tool.name.split('__').slice(2).join('__'),description:tool.description.split('exec tool declaration:')[0].trim(),inputSchema:schema(method.parameters[0]?.type),outputSchema:output,inputSchemaProvenance:'TypeScript declaration exposed in this session; source defaults/constraints are overlaid separately where established.',declaration:match[1]});
}
fs.writeFileSync(path.join(dir,'PARSED_TOOL_CONTRACTS.json'),JSON.stringify({tools:results},null,2));
console.log(JSON.stringify({parsed:results.length,servers:[...new Set(results.map(x=>x.serverId))]}));
