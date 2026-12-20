export const chapters={
  room:[
    ['fire','room_fire'],['wall','room_walls_floor'],
    ['curtains','room_curtains'],['rug','room_rug'],['mantel','room_mantel'],
    ['tree','room_tree_unlit'],['decor','room_tree'],['gifts','room_gifts'],
    ['chair','room_armchair'],['table','room_table_empty']
  ],
  yard:[
    ['path','yard_path_snow'],['house','yard_house_fence'],['windows','yard_windows'],
    ['house','yard_lantern_unlit'],['lantern','yard_lantern'],
    ['wreath','yard_wreath_sconces'],['yardTree','yard_tree'],['snowmen','yard_snowmen'],
    ['yardGarlands','yard_garlands'],['yardGarlands','yard_bg_full']
  ]
};
export const artKey=name=>name.endsWith('_full')?name:'layer_'+name;
export const SCENE_ASSETS=[
  'room_bg_cold','yard_bg_cold','room_full','layer_room_cleanup',
  ...Object.values(chapters).flat().map(([,name])=>artKey(name))
];
