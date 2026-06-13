import i from '../../ui_core/i';
import AssociateEntryType  from '../../enums/AssociateEntryType';
const  UserButtonAndPanelEntries = [
	{
		propertyNameEntries:'myAssociates', 
		title:'Friends', 
		associateEntryType:AssociateEntryType.MyAssociates,
		methodName:'clickedMyAssociates',
		img:i('Associates'), 
		imgHover:i('AssociatesHover')
	}, 
	{
		propertyNameEntries:undefined,
		title:'Add',
		associateEntryType:AssociateEntryType.AddAssociate,
		methodName:'clickedAddAssociate',
		img:i('AddAssociate'),
		imgHover:i('AddAssociateHover')
	},
	{
		propertyNameEntries:'receivedRequests',
		title:'Requests',
		associateEntryType:AssociateEntryType.ReceivedRequest,
		methodName:'showReceivedAssociateRequests',
		img:i('Envelope'), 
		imgHover:i('EnvelopeHover')
	}, 
	{
		propertyNameEntries:'sentRequests', 
		title:'Sent', 
		associateEntryType:AssociateEntryType.SentRequest,
		methodName:'showSentAssociateRequests', 
		img:i('Sent'), 
		imgHover:i('SentHover')
	}
];
export default UserButtonAndPanelEntries;