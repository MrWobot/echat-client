import E from '../ui_core/E';
import './Snippets.css';

export default class TextInfo{
	constructor({model}){
		if(!model)throw new Error('No model');
		this._element = E.div('text-info');
	}
	get element(){
		return this._element;
	}
}