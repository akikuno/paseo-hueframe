import { useState, useEffect } from "react";
import { Text, View, Pressable, TextInput } from "react-native";
import { Icon } from "@getpaseo/plugin/client/ui";
import logo from "./hueframe.svg";
import { useWorkspace, useWorkspaces, type PluginSurfaceProps, type WorkspaceRef } from "@getpaseo/plugin/client";

type Target = {
  id: string; hostId: string; name: string; projectId: string | null;
  projectDisplayName: string | null; branch: string | null; title: string | null;
};
type Editor = {
  edit: (workspace: Target) => void;
  current: () => {host: string; id: string} | null;
  color: (workspace: Target) => {color: string; scope: string} | null;
  subscribe: (fn: () => void) => () => void;
};

export function makeSettings(editor: Editor) {
  function Row({item, theme}: {item: WorkspaceRef; theme: PluginSurfaceProps["theme"]}) {
    const ws=useWorkspace(item, w=>({
      id:w.id, hostId:w.hostId, name:w.name, title:w.title, branch:w.branch,
      projectId:w.projectId, projectDisplayName:w.projectDisplayName
    }));
    if (!ws) return null;
    const c=theme.colors, saved=editor.color(ws);
    const title=[ws.projectDisplayName,ws.title || ws.name,ws.branch].filter((v,i,a)=>v && a.indexOf(v)===i).join(" / ");
    const current=editor.current();
    const selected=current?.host===ws.hostId && current.id===ws.id;
    return <Pressable accessibilityRole="button" accessibilityLabel={title+" · Change color"}
      onPress={()=>editor.edit(ws)}
      style={{flexDirection:"row",alignItems:"center",gap:12,padding:12,borderWidth:1,
        borderRadius:10,borderColor:selected?c.accent:c.border,backgroundColor:c.surface1}}>
      <View style={{width:22,height:22,borderRadius:6,borderWidth:1,borderColor:c.border,
        backgroundColor:saved?.color || "transparent"}}/>
      <View style={{flex:1,gap:3}}>
        <Text style={{color:c.foreground,fontWeight:"600"}}>{title}</Text>
        <Text style={{color:c.foregroundMuted,fontSize:12}}>
          {selected?"Current · ":""}{saved?saved.scope+" · "+saved.color.toUpperCase():"Default"}
        </Text>
      </View>
      <Text style={{color:c.accent,fontWeight:"600"}}>Change color</Text>
    </Pressable>;
  }
  return function Colors({host,theme}:PluginSurfaceProps) {
    const [query,setQuery]=useState("");
    const [,refresh]=useState(0);
    useEffect(()=>editor.subscribe(()=>refresh(n=>n+1)),[]);
    const current=editor.current();
    const q=query.trim().toLowerCase();
    const items=useWorkspaces({
      hosts:[host.id],
      where:w=>[w.projectDisplayName,w.name,w.title,w.branch].join(" ").toLowerCase().includes(q),
      orderBy:(a,b)=>Number(b.id===current?.id)-Number(a.id===current?.id) ||
        (a.projectDisplayName||"").localeCompare(b.projectDisplayName||"") || a.name.localeCompare(b.name)
    });
    const c=theme.colors;
    return <View style={{gap:10}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:10}}>
        <Icon icon={{svg:logo}} size={32} />
        <Text style={{color:c.foreground,fontWeight:"600",fontSize:17}}>Workspace colors</Text>
      </View>
      <Text style={{color:c.foregroundMuted}}>Select a workspace, choose Workspace or Project, then pick a color and press Save. Reset removes the selected override.</Text>
      <TextInput placeholder="Find a workspace, project or branch" value={query} onChangeText={setQuery}
        placeholderTextColor={c.foregroundMuted} style={{color:c.foreground,borderColor:c.border,borderWidth:1,borderRadius:8,padding:10}}/>
      {items.length===0 && <Text style={{color:c.foregroundMuted}}>{q?"No matching workspaces.":"Open a workspace on "+host.label+" to get started."}</Text>}
      {items.map(item=><Row key={item.key} item={item} theme={theme}/>)}
    </View>;
  };
}
