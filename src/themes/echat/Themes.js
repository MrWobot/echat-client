import Icons from '../../icons/Icons';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Storage from '../../core/Storage';
import exposeBinding from '../../mvvm/exposeBinding';
import ThemeViewModel from '../../view_models/ThemeViewModel';

import EChatOriginalIcons from './EChatOriginalIcons';
import EChatUrbanIcons from './EChatUrbanIcons';
import EChatDarkIcons from './EChatDarkIcons';
import EChatDark2Icons from './EChatDark2Icons';

let themes = [
	{name:'dark', icons:EChatDarkIcons, styles:'/styles/EChatDark.css'},
	{name:'dark2', icons:EChatDark2Icons, styles:'/styles/EChatDark2.css'},
	{name:'urban', icons:EChatUrbanIcons, styles:'/styles/EChatUrban.css'},
	{name:'original', icons:EChatOriginalIcons, styles:'/styles/EChatOriginal.css'}
];
class Themes{
	static get entries(){
		return themes;
	}
	static set(name){
		Storage.setItem('theme', name);
		const theme = mapNameToTheme.get(name);
		if(theme===Themes._activeTheme)return;
		if(Themes._activeTheme){
			Themes._activeTheme.active = false;
		}
		Themes._activeTheme = theme;
		const stylesUrl = theme.styles;
		const link = document.createElement('link');
		link.rel='stylesheet';
		link.href  = stylesUrl;
		link.type = 'text/css';
		document.head.appendChild(link);
		if(currentLink){
			document.head.removeChild(currentLink);
		}
		currentLink = link;
		Icons.update(theme.icons);
		theme.active = true;
	}
	static get menuVisible(){
		return Themes._menuVisible;
	}
	static set menuVisible(value){
		if(Themes._menuVisible===value)return;
		Themes._menuVisible = value;
		Themes.bindingsHandler.changed('menuVisible', value);
	}
}
themes = themes.map(t=>new ThemeViewModel({model:t, setActive:Themes.set}));
const mapNameToTheme = new Map();
themes.forEach(t=>mapNameToTheme.set(t.name, t));
let currentLink;
exposeBinding(Themes, 'menuVisible', ()=>Themes.menuVisible, (value)=>Themes.menuVisible = value);
exposeBinding(Themes, 'entries', ()=>Themes.entries);
setTimeout(()=>{
	Storage.getItem('theme').then((theme)=>{
		if(isNullOrUndefined(theme)){
			Themes.set('dark');
			return;
		}
		Themes.set(theme);
	}).catch((err)=>{
		console.error(err);
		Themes.set('original');
	});
}, 0);
export default Themes;