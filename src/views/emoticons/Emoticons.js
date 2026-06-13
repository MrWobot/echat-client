import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Emoticon from './Emoticon';
import Category from './Category';
export default class Emoticons{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		this._element = E.div('emoticons');
		const element = this._element;
		const disposes = [];
		this._disposes = disposes;
		this._categories = model.emoticonCategories.map(e=>{
			const category = new Category({model:e});
			element.appendChild(category.element);
			return category;
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
		this.myBindings?.dispose();
	}
}