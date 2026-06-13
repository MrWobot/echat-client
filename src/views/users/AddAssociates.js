import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import Dialog  from '../../components/Dialog';
import SendAssociateInviteButton  from '../../components/SendAssociateInviteButton';
import InviteFailedReason  from '../../enums/InviteFailedReason';
import TextBox  from '../../tippler_ui/TextBox';
import Blocker  from '../../tippler_ui/Blocker';
import Spinner  from '../../tippler_ui/Spinner';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import AddAssociatesByUsername  from './AddAssociatesByUsername';
import 	'./AddAssociates.css';
export default class AddAssociates{
	constructor({model}){
		const disposes = [];
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		this._byUsername = new AddAssociatesByUsername({model:model.addAssociatesByUsername, disposes});
		this._element = E.div('add-associates');
		this._children = [
			/*new TextBox({
				className:'email', placeholder:'Email', 
				propertyName:'inviteEmail', model}),
			new TextBox({
				className:'phone-number', placeholder:'PhoneNumber', 
				propertyName:'invitePhoneNumber', model}), 
			new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				propertyNameItems:'associateTypes', propertyNameSelectedValues:'addAssociateSelectedAssociateTypes'}),
			new SendAssociateInviteButton({
				model, disposes, methodNameClick:'clickedSendInvite'}), 
			*/
			this._byUsername,
			//new Blocker({model, propertyNameBlocking:'busy'}),
			//new Spinner({model, propertyNameVisible:'busy'})
		];
		this._children.forEach(e=>this._element.appendChild(e.element));
		//model.addEventListener('addAssociateEnterEmailOrPhoneNumber', this._handleAddAssociateEnterEmailOrPhoneNumber);
		//model.addEventListener('inviteResponse', this._handleInviteResponse);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this._children.forEach(c=>c.dispose&&c.dispose());
	}
	
	/*
	_handleInviteResponse({success, failedReason}){
		if(success)return;
		let message;
		switch(failedReason){
			case InviteFailedReason.CannotFindUser:
				message = 'Cannot find user!'
			break;
			case InviteFailedReason.CannotInviteYourself:
				message = 'Cannot invite yourself!';
			break;
		}
		this._showDialog({
			preventInterraction:true, options:[{text:'OK'}], 
			message
		});
	}
	_handleAddAssociateEnterEmailOrPhoneNumber(){
		this._showDialog({options:[{text:'OK'}], 
			message:'You must enter a valid Email or Phone Number!'
		});
	}
	_showDialog({options, message}){
		this._currentDialog?.dispose();
		this._currentDialog = new Dialog({
			preventInterraction:true, 
			options,
			message,
			title:null,
			className:'error', 
			onClickClose:()=>this._emailTextElement.focus()
		});
		this._element.appendChild(this._currentDialog.element);
	}*/
}