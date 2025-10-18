export default async function handler(req,res){
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,error:'Method Not Allowed'})}
  const { password } = req.body || {};
  const secret = process.env.ADMIN_PASSWORD;
  if(!secret) return res.status(500).json({ok:false,error:'Server not configured'});
  if(!password) return res.status(400).json({ok:false,error:'No password provided'});
  if(password === secret) return res.status(200).json({ok:true,token:'admin_ok'});
  return res.status(401).json({ok:false,error:'Invalid password'});
}
