import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import './PageHeader.css';
export default class PageHeader{
	constructor({model}){
		this._element = E.div('page-header');
	}
	get element(){
		return this._element;
	}
}