import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import VerticalMenu from '../../tippler_ui/VerticalMenu';
import MenuItem from '../../enums/MenuItem';
import E from '../../ui_core/E';
import './FriendsCategory.css';
export default class FriendsCategory{
	constructor({model}){
		this._element = E.div('friends-category');
	}
	get element(){
		return this._element;
	}
}