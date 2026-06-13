import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import MyProfileButton from '../../components/MyProfileButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ReceivedAssociateRequestsButton from '../../components/ReceivedAssociateRequestsButton';
import SentAssociateRequestsButton from '../../components/SentAssociateRequestsButton';
import MyAssociatesButton from '../../components/MyAssociatesButton';
import AddAssociateButton from '../../components/AddAssociateButton';
import './AssociatesMenu.css';
export default class AssociatesMenu{
	constructor({model, showMyProfileButton}){
		if(isNullOrUndefined(showMyProfileButton))
			showMyProfileButton = true;
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this._element = E.div('associates-menu');
		this.dispose= this.dispose.bind(this);
		let entries =showMyProfileButton?[new MyProfileButton({model, disposes,
		showText:true, methodNameClick:'clickedMyProfile'})]:[];
		if(showMyProfileButton)
		entries = entries.concat([ 
			new MyAssociatesButton({model, 
				disposes, showText:true, methodNameClick:'clickedMyAssociates'}),
			new AddAssociateButton({model, disposes, showText:true, methodNameClick:'clickedAddAssociate'}),
			new ReceivedAssociateRequestsButton({model, 
				disposes, showText:true, methodNameClick:'showReceivedAssociateRequests'}),
			new SentAssociateRequestsButton({model, 
				disposes, showText:true, methodNameClick:'showSentAssociateRequests'})
		]);
		entries.forEach(b=>this._element.appendChild(b.element));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}