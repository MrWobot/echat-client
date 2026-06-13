import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Conversation from './Conversation';
import WallPost from './WallPost';
import './Comments.scss';
export default class Comments extends Conversation{
	constructor({model}){
		super({
			model, 
			latestAtBottomElseTop:false,
			conversationInputAtBottomElseTop:true,
			useButtonBar:false
		});
		this._element.classList.add('comments'); 
		this.dispose = this.dispose.bind(this);
		model.addEventListener('dispose', this.dispose);
	}
	dispose(){
		super.dispose();
		this._element.parentNode?.removeChild(this._element);
	}
}