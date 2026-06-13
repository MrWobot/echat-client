import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import VerticalMenu from '../../tippler_ui/VerticalMenu';
import MenuItem from '../../enums/MenuItem';
import E from '../../ui_core/E';
import FriendsCategory from './FriendsCategory';
import './Friends.css';
export default class Friends{
	constructor({model}){
		this._element = E.div('friends');
		this._verticalMenu = new VerticalMenu({
			model,
			items:[
				{text:'Online', value:MenuItem.Online},
				{text:'All', value:MenuItem.All},
				{text:'Offline', value:MenuItem.Offline}
			],
			propertyNameActiveItemValue:'activeMenuItem'
		});
		this._online = new FriendsCategory({model:model.online});
		this._all = new FriendsCategory({model:model.all});
		this._offline = new FriendsCategory({model:model.offline});
		[this._verticalMenu, this._online, this._all, this._offline]
		.forEach(e=>this._element.appendChild(e.element));
	}
	get element(){
		return this._element;
	}
}